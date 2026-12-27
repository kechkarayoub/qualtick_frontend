/**
 * Authentication Types
 * 
 * TypeScript definitions for authentication-related data structures
 */

export interface User {
  id: number;
  email: string;
  username?: string;
  current_language?: string;
  first_name?: string;
  last_name?: string;
  user_phone_number?: string;
  user_phone_number_to_verify?: string;
  user_image_url?: string;
  user_initials_bg_color?: string;
  user_theme?: string;
  user_timezone?: string;
  user_address?: string;
  user_birthday?: string | null;
  user_cin?: string;
  user_country?: string;
  user_gender?: string;
  permissions?: string[];
  is_superuser?: boolean;
  is_user_email_validated?: boolean;
  is_user_phone_number_validated?: boolean;
  date_joined?: string;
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
  profile_image?: File | null | String;
  image_updated: boolean | String;
}

export interface LoginCredentials {
  email_or_username: string;
  password: string;
  rememberMe?: boolean;
}

export interface ConsentData {
  acceptTerms: boolean;
  acceptPrivacy: boolean;
  acceptCookies: boolean;
  consentTimestamp: string;
  consentMethod: 'traditional' | 'oauth' | 'progressive';
  ipAddress?: string;
  userAgent?: string;
}

export interface RegisterCredentials {
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  username: string;
  consentData?: ConsentData;
}

export interface SocialUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  name: string;
  photo?: string;
}

export type SocialAuthResult =
  | { provider: 'facebook'; user: SocialUser; accessToken: string }
  | { provider: 'google' | 'apple'; user: SocialUser; idToken: string; accessToken?: string };

type SocialProviderToken =
  | { type_third_party: 'facebook'; access_token: string; id_token?: never }
  | { type_third_party: 'google' | 'apple'; id_token: string; access_token?: never };

export type SocialLoginCredentials = {
  email: string;
  from_platform: 'web' | 'android' | 'ios';
  selected_language?: string;
  consentData?: ConsentData;
} & SocialProviderToken;

export type SocialRegisterCredentials = {
  email: string;
  from_platform: 'web' | 'android' | 'ios';
  selected_language?: string;
  first_name: string;
  last_name: string;
  user_image_url?: string;
  consentData?: ConsentData;
} & SocialProviderToken;

export interface AuthResponse {
  user: User;
  access_token: string;
  refresh_token: string;
  success: boolean;
  message?: string;
  is_new_user?: boolean;
  already_verified?: boolean;
  user_id?: string;
  username?: string;
  email_verification_required?: boolean;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface ResendEmailVerificationCredentials {
  user_id?: string;
  username?: string;
  resend_verification_email?: boolean;
  selected_language?: string;
}
