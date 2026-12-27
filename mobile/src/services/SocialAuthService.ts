/**
 * Social Authentication Service
 *
 * Obtains provider credentials for the backend social-auth endpoints.
 */

import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import { appleAuth, appleAuthAndroid } from '@invertase/react-native-apple-authentication';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import { AccessToken, GraphRequest, GraphRequestManager, LoginManager, Settings } from 'react-native-fbsdk-next';
import { Platform } from 'react-native';

import config from '../config/config';
import type { SocialAuthResult } from '../types/auth.types';

interface FacebookProfile {
  id?: string;
  name?: string;
  email?: string;
  picture?: { data?: { url?: string } };
}

class SocialAuthService {
  private static instance: SocialAuthService;
  private isGoogleConfigured = false;

  private constructor() {
    this.initializeServices();
  }

  public static getInstance(): SocialAuthService {
    if (!SocialAuthService.instance) SocialAuthService.instance = new SocialAuthService();
    return SocialAuthService.instance;
  }

  private async initializeServices(): Promise<void> {
    if (config.features.enableGoogleLogin) await this.initializeGoogle();
    this.initializeFacebook();
  }

  private async initializeGoogle(): Promise<void> {
    const webClientId = config.social.google.webClientId;
    if (!webClientId || !/\.apps\.googleusercontent\.com$/.test(webClientId)) {
      console.error('Google webClientId is missing or invalid. Check REACT_APP_GOOGLE_SIGN_IN_WEB_CLIENT_ID.');
      this.isGoogleConfigured = false;
      return;
    }

    try {
      await GoogleSignin.configure({
        webClientId,
        iosClientId: config.social.google.iosClientId,
        offlineAccess: true,
        hostedDomain: '',
        forceCodeForRefreshToken: true,
      });
      this.isGoogleConfigured = true;
    } catch (error) {
      console.error('Failed to configure Google Sign-In:', error);
      this.isGoogleConfigured = false;
    }
  }

  private initializeFacebook(): void {
    const { appId, clientToken } = config.social.facebook;
    if (!appId) return;
    Settings.setAppID(appId);
    if (clientToken) Settings.setClientToken(clientToken);
    Settings.initializeSDK();
  }

  public isGoogleSignInAvailable(): boolean {
    return config.features.enableGoogleLogin && this.isGoogleConfigured;
  }

  public isFacebookSignInAvailable(): boolean {
    return config.features.enableFacebookLogin && Boolean(config.social.facebook.appId);
  }

  public isAppleSignInAvailable(): boolean {
    if (!config.features.enableAppleLogin) return false;
    if (Platform.OS === 'ios') return appleAuth.isSupported && Boolean(config.social.apple.iosClientId);
    if (Platform.OS === 'android') {
      return appleAuthAndroid.isSupported && Boolean(
        config.social.apple.androidClientId && config.social.apple.redirectUri,
      );
    }
    return false;
  }

  public getAvailableProviders(): string[] {
    const providers: string[] = [];
    if (this.isGoogleSignInAvailable()) providers.push('google');
    if (this.isFacebookSignInAvailable()) providers.push('facebook');
    if (this.isAppleSignInAvailable()) providers.push('apple');
    return providers;
  }

  public async signInWithGoogle(): Promise<SocialAuthResult> {
    if (!this.isGoogleSignInAvailable()) throw new Error('Google Sign-In is not available');

    try {
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      const response = await GoogleSignin.signIn();
      const { data } = response;
      if (!data?.idToken) throw new Error('Google did not return an ID token');

      const credential = auth.GoogleAuthProvider.credential(data.idToken);
      const firebaseCredential = await auth().signInWithCredential(credential);
      const user = data.user;
      const nameParts = user.name?.split(' ') || [];
      return {
        provider: 'google',
        user: {
          id: user.id,
          email: user.email,
          firstName: user.givenName || nameParts[0] || '',
          lastName: user.familyName || nameParts.slice(1).join(' ') || '',
          name: user.name || '',
          photo: user.photo || undefined,
        },
        idToken: data.idToken,
        accessToken: await firebaseCredential.user.getIdToken(),
      };
    } catch (error: any) {
      if (error.code === statusCodes.SIGN_IN_CANCELLED) throw new Error('Google Sign-In was cancelled');
      if (error.code === statusCodes.IN_PROGRESS) throw new Error('Google Sign-In is already in progress');
      if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) throw new Error('Google Play Services not available');
      if (error.code === 'DEVELOPER_ERROR' || error.code === 10) {
        throw new Error('Google Sign-In misconfiguration. Verify OAuth client IDs and Android signing fingerprints.');
      }
      throw new Error(error?.message || 'Google Sign-In failed');
    }
  }

  public async signInWithFacebook(): Promise<SocialAuthResult> {
    if (!this.isFacebookSignInAvailable()) throw new Error('Facebook Sign-In is not configured');
    const login = await LoginManager.logInWithPermissions(['public_profile', 'email'], 'enabled');
    if (login.isCancelled) throw new Error('Facebook Sign-In was cancelled');

    const token = await AccessToken.getCurrentAccessToken();
    if (!token?.accessToken) throw new Error('Facebook did not return an access token');
    const profile = await this.fetchFacebookProfile(token.accessToken);
    if (!profile.email) throw new Error('Facebook did not provide an email address. Grant the email permission and try again.');

    const nameParts = (profile.name || '').trim().split(/\s+/).filter(Boolean);
    return {
      provider: 'facebook',
      user: {
        id: profile.id || token.userID,
        email: profile.email,
        firstName: nameParts[0] || '',
        lastName: nameParts.slice(1).join(' '),
        name: profile.name || '',
        photo: profile.picture?.data?.url,
      },
      accessToken: token.accessToken,
    };
  }

  public async signInWithApple(): Promise<SocialAuthResult> {
    if (!this.isAppleSignInAvailable()) throw new Error('Apple Sign-In is not configured for this device');

    if (Platform.OS === 'ios') {
      const response = await appleAuth.performRequest({
        requestedOperation: appleAuth.Operation.LOGIN,
        requestedScopes: [appleAuth.Scope.FULL_NAME, appleAuth.Scope.EMAIL],
      });
      if (!response.identityToken) throw new Error('Apple did not return an identity token');
      const claims = this.parseJwtPayload(response.identityToken);
      const fullName = response.fullName;
      return {
        provider: 'apple',
        user: {
          id: response.user,
          email: response.email || claims.email || '',
          firstName: fullName?.givenName || '',
          lastName: fullName?.familyName || '',
          name: [fullName?.givenName, fullName?.familyName].filter(Boolean).join(' '),
        },
        idToken: response.identityToken,
      };
    }

    appleAuthAndroid.configure({
      clientId: config.social.apple.androidClientId,
      redirectUri: config.social.apple.redirectUri,
      responseType: appleAuthAndroid.ResponseType.ID_TOKEN,
      scope: appleAuthAndroid.Scope.ALL,
    });
    const response = await appleAuthAndroid.signIn();
    if (!response.id_token) throw new Error('Apple did not return an identity token');
    const claims = this.parseJwtPayload(response.id_token);
    const fullName = response.user?.name;
    return {
      provider: 'apple',
      user: {
        id: String(claims.sub || ''),
        email: response.user?.email || claims.email || '',
        firstName: fullName?.firstName || '',
        lastName: fullName?.lastName || '',
        name: [fullName?.firstName, fullName?.lastName].filter(Boolean).join(' '),
      },
      idToken: response.id_token,
    };
  }

  private fetchFacebookProfile(accessToken: string): Promise<FacebookProfile> {
    return new Promise((resolve, reject) => {
      const request = new GraphRequest(
        'me',
        { accessToken, parameters: { fields: { string: 'id,name,email,picture.type(large)' } } },
        (error, result) => {
          if (error) reject(new Error('Unable to retrieve the Facebook profile'));
          else resolve((result || {}) as FacebookProfile);
        },
      );
      new GraphRequestManager().addRequest(request).start();
    });
  }

  private parseJwtPayload(token: string): { email?: string; sub?: string } {
    try {
      const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const decoded = global.atob(payload + '='.repeat((4 - payload.length % 4) % 4));
      return JSON.parse(decoded);
    } catch {
      throw new Error('The identity provider returned an invalid token');
    }
  }

  public async signOut(): Promise<void> {
    try {
      await auth().signOut();
      if (this.isGoogleSignInAvailable()) await GoogleSignin.signOut();
      if (this.isFacebookSignInAvailable()) LoginManager.logOut();
    } catch (error) {
      console.error('Error signing out:', error);
      throw error;
    }
  }

  public getCurrentUser(): FirebaseAuthTypes.User | null {
    return auth().currentUser;
  }

  public isSignedIn(): boolean {
    return auth().currentUser !== null;
  }
}

export default SocialAuthService;
