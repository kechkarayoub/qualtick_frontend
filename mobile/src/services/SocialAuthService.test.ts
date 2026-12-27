const mockPlatform = { OS: 'ios' as string };
const mockConfig = {
  features: { enableGoogleLogin: true, enableFacebookLogin: true, enableAppleLogin: true },
  social: {
    google: { webClientId: 'test.apps.googleusercontent.com', iosClientId: 'ios-client-id' },
    facebook: { appId: 'facebook-app-id', clientToken: 'facebook-client-token' },
    apple: { iosClientId: 'com.example.app', androidClientId: 'com.example.service', redirectUri: 'https://example.com/callback' },
  },
};

const mockGoogleSignin = {
  configure: jest.fn(),
  hasPlayServices: jest.fn(),
  signIn: jest.fn(),
  signOut: jest.fn(),
};
const mockStatusCodes = {
  SIGN_IN_CANCELLED: 'SIGN_IN_CANCELLED',
  IN_PROGRESS: 'IN_PROGRESS',
  PLAY_SERVICES_NOT_AVAILABLE: 'PLAY_SERVICES_NOT_AVAILABLE',
};
const mockGoogleCredential = { provider: 'google' };
const mockFirebaseUser = { getIdToken: jest.fn() };
const mockAuthClient = {
  signInWithCredential: jest.fn(),
  signOut: jest.fn(),
  currentUser: null as any,
};
const mockAuthFactory: any = jest.fn(() => mockAuthClient);
mockAuthFactory.GoogleAuthProvider = { credential: jest.fn(() => mockGoogleCredential) };
const mockFacebookLogin = jest.fn();
const mockFacebookAccessToken = jest.fn();
const mockGraphProfile = jest.fn();
const mockApplePerformRequest = jest.fn();
const mockAppleAndroidConfigure = jest.fn();
const mockAppleAndroidSignIn = jest.fn();
const mockFacebookSettings = { setAppID: jest.fn(), setClientToken: jest.fn(), initializeSDK: jest.fn() };

jest.mock('react-native', () => ({ Platform: mockPlatform }));
jest.mock('../config/config', () => ({ __esModule: true, default: mockConfig }));
jest.mock('@react-native-google-signin/google-signin', () => ({ GoogleSignin: mockGoogleSignin, statusCodes: mockStatusCodes }));
jest.mock('@react-native-firebase/auth', () => ({ __esModule: true, default: mockAuthFactory }));
jest.mock('@invertase/react-native-apple-authentication', () => ({
  appleAuth: {
    isSupported: true,
    Operation: { LOGIN: 'LOGIN' },
    Scope: { FULL_NAME: 'FULL_NAME', EMAIL: 'EMAIL' },
    performRequest: (...args: any[]) => mockApplePerformRequest(...args),
  },
  appleAuthAndroid: {
    isSupported: true,
    ResponseType: { ID_TOKEN: 'ID_TOKEN' },
    Scope: { ALL: 'ALL' },
    configure: (...args: any[]) => mockAppleAndroidConfigure(...args),
    signIn: (...args: any[]) => mockAppleAndroidSignIn(...args),
  },
}));
jest.mock('react-native-fbsdk-next', () => ({
  AccessToken: { getCurrentAccessToken: (...args: any[]) => mockFacebookAccessToken(...args) },
  GraphRequest: class {
    private callback: (error: unknown, result?: unknown) => void;
    constructor(_path: string, _options: unknown, callback: (error: unknown, result?: unknown) => void) {
      this.callback = callback;
    }
    run() { this.callback(null, mockGraphProfile()); }
  },
  GraphRequestManager: class {
    private request: any;
    addRequest(request: any) { this.request = request; return this; }
    start() { this.request.run(); }
  },
  LoginManager: {
    logInWithPermissions: (...args: any[]) => mockFacebookLogin(...args),
    logOut: jest.fn(),
  },
  Settings: mockFacebookSettings,
}));

describe('SocialAuthService', () => {
  const loadServiceClass = () => require('./SocialAuthService').default;
  const flush = () => new Promise<void>(resolve => setImmediate(resolve));

  beforeEach(() => {
    jest.clearAllMocks();
    mockPlatform.OS = 'ios';
    mockConfig.features.enableGoogleLogin = true;
    mockConfig.features.enableFacebookLogin = true;
    mockConfig.features.enableAppleLogin = true;
    mockGoogleSignin.configure.mockResolvedValue(undefined);
    mockGoogleSignin.hasPlayServices.mockResolvedValue(true);
    mockGoogleSignin.signOut.mockResolvedValue(undefined);
    mockGoogleSignin.signIn.mockResolvedValue({ data: { idToken: 'google-id-token', user: {
      id: 'user-1', email: 'user@example.com', givenName: 'John', familyName: 'Doe', name: 'John Doe', photo: 'https://img',
    } } });
    mockFacebookLogin.mockResolvedValue({ isCancelled: false });
    mockFacebookAccessToken.mockResolvedValue({ accessToken: 'facebook-access-token', userID: 'fb-user' });
    mockGraphProfile.mockReturnValue({ id: 'fb-user', email: 'user@example.com', name: 'John Doe', picture: { data: { url: 'https://img' } } });
    mockApplePerformRequest.mockResolvedValue({
      user: 'apple-user', email: 'user@example.com', identityToken: 'header.eyJzdWIiOiJhcHBsZS11c2VyIiwiZW1haWwiOiJ1c2VyQGV4YW1wbGUuY29tIn0.signature',
      fullName: { givenName: 'John', familyName: 'Doe' },
    });
    mockAppleAndroidSignIn.mockResolvedValue({ id_token: 'header.eyJzdWIiOiJhcHBsZS11c2VyIiwiZW1haWwiOiJ1c2VyQGV4YW1wbGUuY29tIn0.signature', user: { email: 'user@example.com', name: { firstName: 'John', lastName: 'Doe' } } });
    mockFirebaseUser.getIdToken.mockResolvedValue('firebase-access-token');
    mockAuthClient.signInWithCredential.mockResolvedValue({ user: mockFirebaseUser });
    mockAuthClient.signOut.mockResolvedValue(undefined);
    mockAuthClient.currentUser = null;
  });

  afterEach(() => jest.resetModules());

  it('initializes the provider SDKs and exposes configured providers', async () => {
    const service = loadServiceClass().getInstance();
    await flush();
    expect(mockGoogleSignin.configure).toHaveBeenCalled();
    expect(mockFacebookSettings.setAppID).toHaveBeenCalledWith('facebook-app-id');
    expect(service.getAvailableProviders()).toEqual(['google', 'facebook', 'apple']);
  });

  it('returns singleton instance', async () => {
    const Service = loadServiceClass();
    const first = Service.getInstance();
    expect(Service.getInstance()).toBe(first);
    await flush();
  });

  it('signs in with Google and preserves the provider ID token', async () => {
    const service = loadServiceClass().getInstance();
    await flush();
    const result = await service.signInWithGoogle();
    expect(mockAuthFactory.GoogleAuthProvider.credential).toHaveBeenCalledWith('google-id-token');
    expect(result).toMatchObject({ provider: 'google', idToken: 'google-id-token', user: { email: 'user@example.com' } });
  });

  it('returns a Facebook access token and profile', async () => {
    const service = loadServiceClass().getInstance();
    const result = await service.signInWithFacebook();
    expect(mockFacebookLogin).toHaveBeenCalledWith(['public_profile', 'email'], 'enabled');
    expect(result).toEqual({ provider: 'facebook', accessToken: 'facebook-access-token', user: {
      id: 'fb-user', email: 'user@example.com', firstName: 'John', lastName: 'Doe', name: 'John Doe', photo: 'https://img',
    } });
  });

  it('returns Apple ID tokens on iOS and Android', async () => {
    const service = loadServiceClass().getInstance();
    const iosResult = await service.signInWithApple();
    expect(iosResult).toMatchObject({ provider: 'apple', idToken: expect.any(String), user: { id: 'apple-user', email: 'user@example.com' } });

    mockPlatform.OS = 'android';
    const androidResult = await service.signInWithApple();
    expect(mockAppleAndroidConfigure).toHaveBeenCalledWith(expect.objectContaining({
      clientId: 'com.example.service', redirectUri: 'https://example.com/callback',
    }));
    expect(androidResult).toMatchObject({ provider: 'apple', idToken: expect.any(String) });
  });

  it('maps provider cancellation and rejects missing configuration', async () => {
    const service = loadServiceClass().getInstance();
    mockFacebookLogin.mockResolvedValueOnce({ isCancelled: true });
    await expect(service.signInWithFacebook()).rejects.toThrow('Facebook Sign-In was cancelled');

    mockConfig.features.enableAppleLogin = false;
    await expect(service.signInWithApple()).rejects.toThrow('Apple Sign-In is not configured');
  });

  it('supports sign out and current-user helpers', async () => {
    const service = loadServiceClass().getInstance();
    await flush();
    mockAuthClient.currentUser = { uid: 'firebase-user' };
    expect(service.getCurrentUser()).toEqual({ uid: 'firebase-user' });
    expect(service.isSignedIn()).toBe(true);
    await service.signOut();
    expect(mockAuthClient.signOut).toHaveBeenCalled();
    expect(mockGoogleSignin.signOut).toHaveBeenCalled();
  });
});
