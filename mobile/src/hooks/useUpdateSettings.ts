import { useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';

import AuthenticatedApiService from '../services/AuthenticatedApiService';
import SecureStorageService from '../services/SecureStorageService';

export interface UserSettingsUpdate {
  current_language?: string;
  user_timezone?: string;
  user_theme?: string;
}

const apiService = AuthenticatedApiService.getInstance();
const secureStorage = SecureStorageService.getInstance();

const useUpdateSettings = () => {
  const queryClient = useQueryClient();

  const updateSettings = useCallback(async (
    settings: UserSettingsUpdate,
    selectedLanguage: string,
  ) => {
    const response = await apiService.put('/accounts/update-settings/', {
      ...settings,
      selected_language: selectedLanguage,
    });

    if (!response.data?.success || !response.data?.user) {
      throw new Error(response.data?.message || 'Settings update failed');
    }

    const hasSessionTokens = await secureStorage.getSessionItem('access_token');
    const saveUser = hasSessionTokens
      ? secureStorage.setSessionItem
      : secureStorage.setItem;
    await saveUser.call(secureStorage, 'user', JSON.stringify(response.data.user));
    queryClient.setQueryData(['user', 'profile'], response.data.user);

    return response.data.user;
  }, [queryClient]);

  return updateSettings;
};

export default useUpdateSettings;
