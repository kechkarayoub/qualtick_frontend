/**
 * Theme Context for React Native
 * 
 * Provides theme management with light/dark mode support
 */

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';
import { useTranslation } from 'react-i18next';
import Toast from 'react-native-toast-message';
import useAuth from '../hooks/useAuth';
import useUpdateSettings from '../hooks/useUpdateSettings';

export type Theme = 'light' | 'dark' | 'default';
export type ResolvedTheme = 'light' | 'dark' | 'default';

interface ThemeContextType {
  theme: Theme;
  resolvedTheme: ResolvedTheme;
  setTheme: (theme: Theme) => Promise<void>;
  colors: ThemeColors;
}

interface ThemeColors {
  // Background colors
  background: string;
  surface: string;
  card: string;
  
  // Text colors
  text: string;
  textSecondary: string;
  textDisabled: string;
  
  // Brand colors
  primary: string;
  primaryDark: string;
  onPrimary: string;
  secondary: string;
  onSecondary: string;
  accent: string;
  
  // Status colors
  success: string;
  warning: string;
  error: string;
  onError: string;
  info: string;
  
  // Border colors
  border: string;
  borderLight: string;
  
  // Other colors
  shadow: string;
  overlay: string;
}

const lightColors: ThemeColors = {
  // Background colors
  background: '#FFFFFF',
  surface: '#F8F9FA',
  card: '#FFFFFF',
  
  // Text colors
  text: '#1A1A1A',
  textSecondary: '#6B7280',
  textDisabled: '#9CA3AF',
  
  // Brand colors
  primary: '#2563EB',
  primaryDark: '#2563EB',
  onPrimary: '#FFFFFF',
  secondary: '#64748B',
  onSecondary: '#FFFFFF',
  accent: '#8B5CF6',
  
  // Status colors
  success: '#10B981',
  warning: '#F59E0B',
  error: '#DC2626',
  onError: '#FFFFFF',
  info: '#06B6D4',
  
  // Border colors
  border: '#E5E7EB',
  borderLight: '#F3F4F6',
  
  // Other colors
  shadow: '#000000',
  overlay: 'rgba(0, 0, 0, 0.5)',
};

const darkColors: ThemeColors = {
  // Background colors
  background: '#0F172A',
  surface: '#1E293B',
  card: '#1E293B',
  
  // Text colors
  text: '#F1F5F9',
  textSecondary: '#94A3B8',
  textDisabled: '#64748B',
  
  // Brand colors
  primary: '#60A5FA',
  primaryDark: '#3B82F6',
  onPrimary: '#0F172A',
  secondary: '#94A3B8',
  onSecondary: '#0F172A',
  accent: '#A78BFA',
  
  // Status colors
  success: '#34D399',
  warning: '#FBBF24',
  error: '#F87171',
  onError: '#0F172A',
  info: '#22D3EE',
  
  // Border colors
  border: '#374151',
  borderLight: '#4B5563',
  
  // Other colors
  shadow: '#000000',
  overlay: 'rgba(0, 0, 0, 0.7)',
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: React.ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const { i18n } = useTranslation();
  const updateSettings = useUpdateSettings();
  const systemColorScheme = useColorScheme();
  const [theme, setThemeState] = useState<Theme>('default');
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>('default');

  // Update theme when user data changes
  useEffect(() => {
    if (user?.user_theme) {
      setThemeState(user.user_theme as Theme);
    }
  }, [user?.user_theme]);

  // Resolve the actual theme (handle 'default' setting)
  useEffect(() => {
    if (theme === 'default') {
      setResolvedTheme(systemColorScheme === 'dark' ? 'dark' : systemColorScheme === 'light' ? 'light' : 'default');
    } else {
      setResolvedTheme(theme as ResolvedTheme);
    }
  }, [theme, systemColorScheme]);

  const setTheme = async (newTheme: Theme) => {
    if (newTheme === theme) return;
    try {
      if (user) {
        await updateSettings({ user_theme: newTheme }, i18n.language);
      }
      setThemeState(newTheme);
    } catch (error) {
      console.error('Error setting theme:', error);
      Toast.show({
        type: 'error',
        text1: i18n.t('errors:title', { defaultValue: 'Error' }),
        text2: i18n.t('settings:preferences.updateError', { defaultValue: 'Failed to update settings' }),
      });
    }
  };

  const colors = resolvedTheme === 'dark' ? darkColors : lightColors;

  const value: ThemeContextType = {
    theme,
    resolvedTheme,
    setTheme,
    colors,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export { lightColors, darkColors };
export default ThemeContext;
