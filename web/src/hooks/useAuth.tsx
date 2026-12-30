/**
 * useAuth Hook
 * 
 * Custom hook for authentication state management
 * Provides authentication status, user data, and auth actions
 */

import { useState, useEffect, useCallback } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import i18n from '../i18n';

import AuthenticatedApiService from '../services/AuthenticatedApiService';
import FCMService from '../services/FCMService';
import SecureStorageService from '../services/SecureStorageService';
import WebSocketService from '../services/WebSocketService';

export interface User {
  id: number;
  email: string;
  username?: string;
  first_name?: string;
  last_name?: string;
  user_phone_number?: string;
  user_image_url?: string;
  user_theme?: string;
  user_address?: string;
  user_birthday?: string | null;
  user_cin?: string;
  user_country?: string;
  user_gender?: string;
  is_user_email_validated?: boolean;
  is_user_phone_number_validated?: boolean;
  current_language?: string;
  user_timezone?: string;
  date_joined?: string;
  user_initials_bg_color?: string;
  user_phone_number_to_verify?: string;
  permissions?: string[];
  is_superuser?: boolean;
}

export interface UserProfileUpdate {
  email: string;
  first_name: string;
  last_name: string;
  user_phone_number: string;
  user_address: string;
  user_birthday: string | Date | null;
  user_cin: string;
  user_country: string;
  user_gender: string;
  username: string;
  profile_image?: File | null | String; // File or URL string
  image_updated: boolean | String;
}

export interface LoginCredentials {
  email_or_username: string; // Changed to match backend API field name
  password: string;
  rememberMe?: boolean;
}

export interface RegisterCredentials {
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  username: string;
}

type SocialProviderToken =
  | { type_third_party: 'facebook'; access_token: string; id_token?: never }
  | { type_third_party: 'google' | 'apple'; id_token: string; access_token?: never };

export type SocialLoginCredentials = {
  email: string;
  from_platform: 'web' | 'android' | 'ios';
  selected_language?: string;
} & SocialProviderToken;

export type SocialRegisterCredentials = {
  email: string;
  from_platform: 'web' | 'android' | 'ios';
  selected_language?: string;
  first_name: string; // Optional for registration
  last_name: string; // Optional for registration
  user_image_url?: string; // Optional for registration
} & SocialProviderToken;

export interface ResendEmailVerificationCredentials {
  user_id?: string;
  username?: string;
  resend_verification_email?: boolean;
  selected_language?: string;
}

interface AuthResponse {
  user: User;
  access_token: string;
  refresh_token: string;
  success: boolean;
  message?: string;
  is_new_user?: boolean; // Added to indicate if this is a new user registration
  already_verified?: boolean; // Added to indicate if email is already verified
}

let authenticatedSnapshot = false;
let authStateRevision = 0;
const authStateListeners = new Set<(isAuthenticated: boolean) => void>();

const subscribeToAuthState = (listener: (isAuthenticated: boolean) => void) => {
  authStateListeners.add(listener);
  return () => {
    authStateListeners.delete(listener);
  };
};

const publishAuthState = (isAuthenticated: boolean) => {
  authStateRevision += 1;
  authenticatedSnapshot = isAuthenticated;
  authStateListeners.forEach((listener) => listener(isAuthenticated));
};

const apiService = AuthenticatedApiService.getInstance();
const secureStorage = SecureStorageService.getInstance();
const webSocketService = WebSocketService.getInstance();
const fcmService = FCMService.getInstance();
let activeLogoutPromise: Promise<void> | null = null;

const useAuth = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [isInitialized, setIsInitialized] = useState(false);

  // Check if user is authenticated by looking for tokens
  const [isAuthenticated, setIsAuthenticated] = useState(authenticatedSnapshot);

  // Initialize authentication state
  useEffect(() => {
    const revisionAtStart = authStateRevision;
    const handleAuthStateChange = (nextAuthState: boolean) => setIsAuthenticated(nextAuthState);
    const unsubscribe = subscribeToAuthState(handleAuthStateChange);
    const checkAuthState = async () => {
      try {
        const hasToken = Boolean(await apiService.hasValidToken());
        if (authStateRevision === revisionAtStart) {
          publishAuthState(hasToken);
        }
      } catch (error) {
        console.error('Error checking auth state:', error);
        if (authStateRevision === revisionAtStart) {
          publishAuthState(false);
        }
      } finally {
        setIsInitialized(true);
      }
    };

    checkAuthState();
    return unsubscribe;
  }, []);

  // Get current user data
  const {
    data: user,
    isLoading: isUserLoading,
    error: userError,
  } = useQuery({
    queryKey: ['user', 'profile'],
    queryFn: async () => {
      // Check both session and local storage for user data
      let storedUser = await secureStorage.getSessionItem('user');
      if (!storedUser) {
        storedUser = await secureStorage.getItem('user');
      }
      
      if (storedUser) {
        try {
          return JSON.parse(storedUser);
        } catch (error) {
          console.error('Error parsing stored user data:', error);
        }
      }
      
      // If no stored user data, we need to re-authenticate
      // This should not happen in normal flow as login provides user data
      throw new Error('No user profile data available. Please log in again.');
    },
    enabled: isAuthenticated,
    retry: false, // Don't retry as there's no backend endpoint
    staleTime: 0, // Always consider data stale so invalidateQueries works immediately
    gcTime: 5 * 60 * 1000, // Keep data in cache for 5 minutes after component unmounts
  });

  // Login mutation
  const loginMutation = useMutation({
    mutationFn: async (credentials: LoginCredentials): Promise<AuthResponse> => {
      // Add current language to login request
      const loginData = {
        ...credentials,
        selected_language: i18n.language,
      };
      const response = await apiService.post('/accounts/sign-in/', loginData);
      return response.data;
    },
    retry: false,
    onSuccess: async (data, variables) => {
      // Determine storage type based on "Remember me" checkbox
      const useSessionStorage = !variables.rememberMe;
      
      // Store tokens with appropriate persistence
      if (useSessionStorage) {
        // Session storage - cleared when browser closes
        await secureStorage.setSessionItem('access_token', data.access_token);
        await secureStorage.setSessionItem('refresh_token', data.refresh_token);
        await secureStorage.setSessionItem('user', JSON.stringify(data.user));
      } else {
        // Local storage - persistent across browser sessions
        await secureStorage.setItem('access_token', data.access_token);
        await secureStorage.setItem('refresh_token', data.refresh_token);
        await secureStorage.setItem('user', JSON.stringify(data.user));
      }
      
      // Update auth state
      publishAuthState(true);
      
      // Update user data in cache
      queryClient.setQueryData(['user', 'profile'], data.user);
      
      fcmService.initialize();

      // // Connect WebSocket
      // await webSocketService.connect();
      
      const message = variables.rememberMe 
        ? t('messages.loginSuccessRemembered')
        : t('messages.loginSuccess');
      toast.success(message);
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || t('messages.loginFailed');
      toast.error(message);
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (credentials: RegisterCredentials): Promise<AuthResponse> => {
      // Add current language to register request
      const registerData = {
        email: credentials.email.trim(),
        password: credentials.password,
        first_name: credentials.firstName.trim(),
        last_name: credentials.lastName.trim(),
        username: credentials.username.trim(),
        selected_language: i18n.language,
      };
      const response = await apiService.post('/accounts/sign-up/', registerData);
      return response.data;
    },
    onSuccess: async (data) => {
      // Store tokens (backend returns access_token and refresh_token)
      // await secureStorage.setItem('access_token', data.access_token);
      // await secureStorage.setItem('refresh_token', data.refresh_token);
      
      // // Store user data for profile queries
      // await secureStorage.setItem('user', JSON.stringify(data.user));
      
      // // Update auth state
      // setIsAuthenticated(true);
      
      // // Update user data in cache
      // queryClient.setQueryData(['user', 'profile'], data.user);
      
      // Connect WebSocket
      // await webSocketService.connect();

      toast.success(t('messages.registerSuccess'));
    },
    onError: (error: any) => {
      const message = error?.message || t('messages.registerFailed');
      toast.error(message);
    },
  });

  const socialRegisterMutation = useMutation({
    mutationFn: async (credentials: SocialRegisterCredentials): Promise<AuthResponse> => {
      // Add current language to register request
      const response = await apiService.post('/accounts/sign-up-third-party/', credentials);
      return response.data;
    },
    onSuccess: async (data) => {
      if(data.user){
        
        // Store tokens (backend returns access_token and refresh_token)
        await secureStorage.setItem('access_token', data.access_token);
        await secureStorage.setItem('refresh_token', data.refresh_token);
        
        // Store user data for profile queries
        await secureStorage.setItem('user', JSON.stringify(data.user));
        
        // Update auth state
        publishAuthState(true);
        
        // Update user data in cache
        queryClient.setQueryData(['user', 'profile'], data.user);
        
        fcmService.initialize();

        // // Connect WebSocket
        // await webSocketService.connect();

        toast.success(t(data.is_new_user ? 'messages.registerSuccess' : 'messages.loginSuccess'));
      }
      else{
        toast.error(t(data.message || 'messages.registerFailed'));
        console.error('Social registration failed: No user data returned from server');
      }
    },
    onError: (error: any) => {
      const message = error?.message || t('messages.registerFailed');
      toast.error(message);
    },
  });

  // Logout function
  const logout = useCallback((logoutAllDevices: boolean = false): Promise<void> => {
    if (activeLogoutPromise) {
      return activeLogoutPromise;
    }

    const operation = (async () => {
      try {
        try {
          fcmService.destroy();
        } catch (error) {
          console.error('FCM cleanup failed:', error);
        }
        const results = await Promise.allSettled([
          Promise.resolve().then(() => fcmService.deregisterToken()),
          Promise.resolve().then(() => apiService.logout({
            logout_all_devices: logoutAllDevices,
            selected_language: i18n.language,
          })),
        ]);
        results.forEach((result) => {
          if (result.status === 'rejected') {
            console.error('Logout request failed:', result.reason);
          }
        });
      } finally {
        const cleanupResults = await Promise.allSettled([
          Promise.resolve().then(() => apiService.clearTokens()),
          Promise.resolve().then(() => secureStorage.clearSession()),
          Promise.resolve().then(() => secureStorage.removeItem('user')),
          Promise.resolve().then(() => secureStorage.removeSessionItem('user')),
          Promise.resolve().then(() => webSocketService.disconnect()),
        ]);
        cleanupResults.forEach((result) => {
          if (result.status === 'rejected') {
            console.error('Local logout cleanup failed:', result.reason);
          }
        });
        publishAuthState(false);
        queryClient.clear();
        toast.success(t('messages.logoutSuccess'));
      }
    })();

    activeLogoutPromise = operation;
    void operation.then(
      () => {
        if (activeLogoutPromise === operation) {
          activeLogoutPromise = null;
        }
      },
      () => {
        if (activeLogoutPromise === operation) {
          activeLogoutPromise = null;
        }
      },
    );

    return operation;
  }, [queryClient, t]);

  // Update profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: async (profileData: Partial<FormData>) => {
      const response = await apiService.put('/accounts/update-profile/', profileData);
      return response.data;
    },
    retry: false, // Disable automatic retries to prevent double requests on errors
    onSuccess: async (data) => {
      // Store updated user data in the same storage type as tokens first
      const hasSessionTokens = await secureStorage.getSessionItem('access_token');
      const hasLocalTokens = await secureStorage.getItem('access_token');
      
      if(data.access_token){
        if (hasSessionTokens) {
          // User chose not to be remembered, use session storage
          await secureStorage.setSessionItem('access_token', data.access_token);
          await secureStorage.setSessionItem('refresh_token', data.refresh_token);
        } else if (hasLocalTokens) {
          // User chose to be remembered, use local storage
          await secureStorage.setItem('access_token', data.access_token);
          await secureStorage.setItem('refresh_token', data.refresh_token);
        }
      }
      
      // Store updated user data in the same storage type as tokens
      if (hasSessionTokens) {
        await secureStorage.setSessionItem('user', JSON.stringify(data.user));
      } else {
        await secureStorage.setItem('user', JSON.stringify(data.user));
      }
      
      queryClient.setQueryData(['user', 'profile'], data.user);
      queryClient.invalidateQueries({ queryKey: ['user', 'profile'] });
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || t('messages.profileUpdateFailed');
      toast.error(message);
    },
  });

  // Change password mutation
  const changePasswordMutation = useMutation({
    mutationFn: async (passwordData: FormData) => {
      const response = await apiService.put('/accounts/update-profile/', passwordData);
      return response.data;
    },
    retry: false,
    onSuccess: async (data) => {
      if(data.success && !data.wrong_password){
        // Store updated user data in the same storage type as tokens first
        const hasSessionTokens = await secureStorage.getSessionItem('access_token');
        const hasLocalTokens = await secureStorage.getItem('access_token');
        
        if(data.access_token){
          if (hasSessionTokens) {
            // User chose not to be remembered, use session storage
            await secureStorage.setSessionItem('access_token', data.access_token);
            await secureStorage.setSessionItem('refresh_token', data.refresh_token);
          } else if (hasLocalTokens) {
            // User chose to be remembered, use local storage
            await secureStorage.setItem('access_token', data.access_token);
            await secureStorage.setItem('refresh_token', data.refresh_token);
          }
        }
      }
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || t('messages.passwordChangeFailed');
      toast.error(message);
    },
  });

  // Request password reset mutation
  const requestPasswordResetMutation = useMutation({
    mutationFn: async (emailOrUsername: string) => {
      const response = await apiService.post('/accounts/forgot-password/', {
        email_or_username: emailOrUsername,
        selected_language: i18n.language,
      });
      return response.data;
    },
    onSuccess: () => {
      toast.success(t('messages.passwordResetSent'));
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || t('messages.passwordResetFailed');
      toast.error(message);
    },
  });

  // Social login mutation
  const socialLoginMutation = useMutation({
    mutationFn: async (credentials: SocialLoginCredentials): Promise<AuthResponse> => {
      const response = await apiService.post('/accounts/sign-in-third-party/', credentials);
      return response.data;
    },
    onSuccess: async (data) => {
      // Store tokens (backend returns access_token and refresh_token)
      await secureStorage.setItem('access_token', data.access_token);
      await secureStorage.setItem('refresh_token', data.refresh_token);
      
      // Store user data for profile queries
      await secureStorage.setItem('user', JSON.stringify(data.user));
      
      // Update auth state
      publishAuthState(true);
      
      // Update user data in cache
      queryClient.setQueryData(['user', 'profile'], data.user);
      
      fcmService.initialize();

      // // Connect WebSocket
      // await webSocketService.connect();
      
      toast.success(t('messages.loginSuccess'));
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || t('messages.social_login_failed');
      toast.error(message);
    },
  });

  // Resend email verification mutation
  const resendEmailVerificationMutation = useMutation({
    mutationFn: async (credentials: ResendEmailVerificationCredentials): Promise<AuthResponse> => {
      // Use user_id instead of username to match backend expectations
      const data = {
        user_id: credentials.user_id,
        selected_language: credentials.selected_language || i18n.language,
      };
      const response = await apiService.post('/accounts/send-verification-email-link/', data);
      return response.data;
    },
    onSuccess: (data) => {
      const message = data.message || t('auth:emailVerification.resendSuccess');
      toast.success(message);
    },
    onError: (error: any) => {
      let message = t('auth:emailVerification.resendError');
      if (error?.response?.data?.message) {
        message = error.response.data.message;
      }
      toast.error(message);
    },
  });

  return {
    // Auth state
    isAuthenticated,
    isLoading: !isInitialized || isUserLoading,
    isInitialized,
    user,
    userError,

    // Auth actions
    login: loginMutation.mutateAsync,
    socialLogin: socialLoginMutation.mutateAsync,
    register: registerMutation.mutateAsync,
    socialRegister: socialRegisterMutation.mutateAsync,
    logout,
    updateProfile: updateProfileMutation.mutateAsync,
    changePassword: changePasswordMutation.mutateAsync,
    requestPasswordReset: requestPasswordResetMutation.mutateAsync,
    resendEmailVerification: resendEmailVerificationMutation.mutateAsync,

    // Mutation states
    isLoggingIn: loginMutation.isPending,
    isSocialLoggingIn: socialLoginMutation.isPending,
    isRegistering: registerMutation.isPending,
    isUpdatingProfile: updateProfileMutation.isPending,
    isChangingPassword: changePasswordMutation.isPending,
    isRequestingPasswordReset: requestPasswordResetMutation.isPending,
    isResendingEmailVerification: resendEmailVerificationMutation.isPending,
  };
};

export default useAuth;
