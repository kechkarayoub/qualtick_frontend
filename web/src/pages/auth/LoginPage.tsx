/**
 * LoginPage Component
 * 
 * User login page with form validation and authentication
 */

import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useTranslation } from 'react-i18next';
import i18n from '../../i18n';

import useAuth, { LoginCredentials, SocialLoginCredentials, ResendEmailVerificationCredentials } from '../../hooks/useAuth';
import SocialLoginButton from '../../components/SocialLoginButton';
import ShowPasswordButton from '../../components/form/ShowPasswordButton';
import { SocialLoginResult } from '../../services/SocialAuthService';

const LoginPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { login, socialLogin, isLoggingIn, isSocialLoggingIn, resendEmailVerification, isResendingEmailVerification } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [emailVerificationRequired, setEmailVerificationRequired] = useState(false);
  const [userId, setUserId] = useState('');
  const [userEmail, setUserEmail] = useState('');

  const from = location.state?.from?.pathname || '/';
  const prefilledEmail = location.state?.email || '';
  const prefilledUsername = location.state?.username || '';


  // Create validation schema with translations
  const loginSchema: yup.ObjectSchema<LoginCredentials> = yup.object({
    email_or_username: yup
      .string()
      .required(t('common:validation.required', { field: t('common:form.username.label') }))
      .min(3, t('common:validation.min', { field: t('common:form.username.label'), min: 3 })),
    password: yup
      .string()
      .min(6, t('common:validation.min', { field: t('common:form.password.label'), min: 6 }))
      .required(t('common:validation.required', { field: t('common:form.password.label') })),
    rememberMe: yup.boolean().optional(),
  }) as yup.ObjectSchema<LoginCredentials>;

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm<LoginCredentials>({
    resolver: yupResolver(loginSchema),
    defaultValues: {
      email_or_username: prefilledUsername || prefilledEmail,
      password: '',
      rememberMe: true,
    },
  });

  const onSubmit = async (data: LoginCredentials) => {
    try {
      await login(data);
      navigate(from, { replace: true });
    } catch (error: any) {
      console.error('Login error:', error);

      // Handle email verification requirement
      if (error.response?.status === 403 && error.response?.data?.email_verification_required) {
        setEmailVerificationRequired(true);
        setUserId(error.response.data.user_id || '');
        setUserEmail(error.response.data.email || '');
        return;
      }

      // Handle specific validation errors
      if (error?.response?.data?.errors) {
        const serverErrors = error.response.data.errors;
        Object.keys(serverErrors).forEach((field) => {
          setError(field as keyof LoginCredentials, {
            type: 'server',
            message: serverErrors[field],
          });
        });
      }
    }
  };

  const handleSocialLoginSuccess = async (result: SocialLoginResult) => {
    try {
      // Use the social login endpoint with proper data structure
      const commonCredentials = {
        email: result.user.email,
        from_platform: 'web' as const,
        selected_language: i18n.language || 'en',
      };
      const socialLoginData: SocialLoginCredentials = result.provider === 'facebook'
        ? { ...commonCredentials, type_third_party: 'facebook', access_token: result.accessToken }
        : { ...commonCredentials, type_third_party: result.provider, id_token: result.idToken };
      
      await socialLogin(socialLoginData);
      navigate(from, { replace: true });
    } catch (error) {
      console.error('Social login failed:', error);
    }
  };

  const handleSocialLoginError = (error: any) => {
    console.error('Social login error:', error);
  };

  const handleResendVerification = async () => {
    if (!userId) return;

    try {
      const resendEmailData: ResendEmailVerificationCredentials = {
        user_id: userId,
        selected_language: i18n.language,
      };
      
      const response = await resendEmailVerification(resendEmailData);
      const message = response.message || t('auth:emailVerification.resendSuccess');
      const isAlreadyVerified = !!response.already_verified;
      
      setEmailVerificationRequired(false);
    } catch (error: any) {
      // Check if email is already verified
      if (error.response?.status === 401 && error.response?.data?.already_verified) {
        setEmailVerificationRequired(false);
      }
    }
  };

  const handleDismissVerificationMessage = () => {
    setEmailVerificationRequired(false);
    setUserId('');
    setUserEmail('');
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1>
            {t('auth:login.title')}
          </h1>
          <p>
            {t('auth:login.subtitle')}
          </p>
        </div>

        {/* Email Verification Required Message */}
        {emailVerificationRequired && (
          <div className="auth-verification-notice">
            <div className="auth-verification-title">
              <strong>{t('auth:emailVerification.title')}</strong>
            </div>
            <p className="auth-verification-message">
              {t('auth:emailVerification.loginRequiredMessage')}
            </p>
            {userEmail && (
              <p className="auth-verification-email">
                {userEmail}
              </p>
            )}
            <div className="auth-verification-actions">
              <button
                type="button"
                onClick={handleResendVerification}
                disabled={isResendingEmailVerification}
                className={`btn btn-outline btn-sm ${isResendingEmailVerification ? 'loading' : ''}`}
              >
                {isResendingEmailVerification ? (
                  <>
                    <div className="loading-spinner"></div>
                    {t('auth:emailVerification.resending')}
                  </>
                ) : (
                  t('auth:emailVerification.resendButton')
                )}
              </button>
              <button
                type="button"
                onClick={handleDismissVerificationMessage}
                className="btn btn-ghost btn-sm"
              >
                {t('auth:emailVerification.dismissMessage')}
              </button>
            </div>
          </div>
        )}

        <div className="auth-body">
          {/* Social login options */}
          {(process.env.REACT_APP_ENABLE_GOOGLE_LOGIN === 'true' ||
            process.env.REACT_APP_ENABLE_FACEBOOK_LOGIN === 'true' ||
            process.env.REACT_APP_ENABLE_APPLE_LOGIN === 'true') && (
            <>
              <div className="social-buttons">
                <SocialLoginButton 
                  provider="google" 
                  onSuccess={handleSocialLoginSuccess}
                  onError={handleSocialLoginError}
                />
                <SocialLoginButton provider="facebook" onSuccess={handleSocialLoginSuccess} onError={handleSocialLoginError} />
                <SocialLoginButton provider="apple" onSuccess={handleSocialLoginSuccess} onError={handleSocialLoginError} />
              </div>

              <div className="divider">
                {t('auth:oauth.or')}
              </div>
            </>
          )}

          <form onSubmit={handleSubmit(onSubmit)}>
            {/* Username or Email field */}
            <div className="form-group">
              <label className="form-label required" htmlFor="email_or_username">
                {t('common:form.username.label')} / {t('common:form.email.label')}
              </label>
              <input
                {...register('email_or_username')}
                type="text"
                id="email_or_username"
                className={`form-control ${errors.email_or_username ? 'error' : ''}`}
                placeholder={t('common:form.emailOrUsername.placeholder')}
                autoComplete="username"
              />
              {errors.email_or_username && (
                <span className="form-error">
                  {errors.email_or_username.message}
                </span>
              )}
            </div>

            {/* Password field */}
            <div className="form-group">
              <label className="form-label required" htmlFor="password">
                {t('common:form.password.label')}
              </label>
              <div className="form-input-group">
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  className={`form-control ${errors.password ? 'error' : ''}`}
                  placeholder={t('common:form.password.placeholder')}
                  autoComplete="current-password"
                />
                <ShowPasswordButton
                  value={showPassword}
                  onClick={setShowPassword}
                />
              </div>
              {errors.password && (
                <span className="form-error">
                  {errors.password.message}
                </span>
              )}
            </div>

            {/* Remember me and forgot password */}
            <div className="d-flex justify-content-between align-items-center mb-4">
              <label className="form-checkbox">
                <input
                  {...register('rememberMe')}
                  type="checkbox"
                  className="form-checkbox-input"
                />
                <span className="form-checkbox-label mlr-5">
                  {t('common:app.remember')}
                </span>
              </label>

              <Link to="/auth/forgot-password" className="text-primary">
                {t('auth:forgotPassword.title')}
              </Link>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={isLoggingIn || isSocialLoggingIn}
              className="btn btn-primary btn-lg btn-full"
            >
              {(isLoggingIn || isSocialLoggingIn) ? (
                <>
                  <div className="loading-spinner"></div>
                  {t('common:app.loading', { defaultValue: 'Loading...' })}
                </>
              ) : (
                t('auth:login.button')
              )}
            </button>
          </form>
        </div>

        {/* Auth navigation links */}
        {process.env.REACT_APP_ENABLE_SIGNUP === 'true' && (
          <div className="auth-footer">
            <p className="mb-0">
              {t('auth:login.noAccount')}{' '}
              <Link to="/auth/register" className="text-primary">
                {t('auth:login.signUp')}
              </Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoginPage;
