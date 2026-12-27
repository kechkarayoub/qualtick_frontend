import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Text, TouchableOpacity } from 'react-native';

import useUpdateSettings from './useUpdateSettings';

const mockPut = jest.fn();
const mockGetSessionItem = jest.fn();
const mockSetSessionItem = jest.fn();
const mockSetItem = jest.fn();
const mockSetQueryData = jest.fn();

jest.mock('@tanstack/react-query', () => ({
  useQueryClient: () => ({ setQueryData: (...args: any[]) => mockSetQueryData(...args) }),
}));

jest.mock('../services/AuthenticatedApiService', () => ({
  __esModule: true,
  default: { getInstance: () => ({ put: (...args: any[]) => mockPut(...args) }) },
}));

jest.mock('../services/SecureStorageService', () => ({
  __esModule: true,
  default: {
    getInstance: () => ({
      getSessionItem: (...args: any[]) => mockGetSessionItem(...args),
      setSessionItem: (...args: any[]) => mockSetSessionItem(...args),
      setItem: (...args: any[]) => mockSetItem(...args),
    }),
  },
}));

describe('useUpdateSettings', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetSessionItem.mockResolvedValue('session-token');
    mockSetSessionItem.mockResolvedValue(undefined);
    mockSetItem.mockResolvedValue(undefined);
    mockPut.mockResolvedValue({ data: { success: true, user: { id: 12, user_theme: 'dark' } } });
  });

  it('posts settings, persists returned user to session storage, and updates query cache', async () => {
    let update!: ReturnType<typeof useUpdateSettings>;
    const Probe = () => {
      update = useUpdateSettings();
      return <Text>probe</Text>;
    };
    ReactTestRenderer.act(() => { ReactTestRenderer.create(<Probe />); });

    const updatedUser = await update({ user_theme: 'dark' }, 'en');

    expect(mockPut).toHaveBeenCalledWith('/accounts/update-settings/', {
      user_theme: 'dark',
      selected_language: 'en',
    });
    expect(mockSetSessionItem).toHaveBeenCalledWith('user', JSON.stringify(updatedUser));
    expect(mockSetItem).not.toHaveBeenCalled();
    expect(mockSetQueryData).toHaveBeenCalledWith(['user', 'profile'], updatedUser);
  });

  it('uses persistent storage when no session token exists', async () => {
    mockGetSessionItem.mockResolvedValue(null);
    let update!: ReturnType<typeof useUpdateSettings>;
    const Probe = () => {
      update = useUpdateSettings();
      return <Text>probe</Text>;
    };
    ReactTestRenderer.act(() => { ReactTestRenderer.create(<Probe />); });

    await update({ current_language: 'fr' }, 'en');

    expect(mockSetItem).toHaveBeenCalledWith('user', expect.any(String));
    expect(mockSetSessionItem).not.toHaveBeenCalled();
  });

  it('rejects unsuccessful backend responses without changing local user state', async () => {
    mockPut.mockResolvedValue({ data: { success: false, message: 'Invalid timezone' } });
    let update!: ReturnType<typeof useUpdateSettings>;
    const Probe = () => {
      update = useUpdateSettings();
      return <TouchableOpacity><Text>probe</Text></TouchableOpacity>;
    };
    ReactTestRenderer.act(() => { ReactTestRenderer.create(<Probe />); });

    await expect(update({ user_timezone: 'Invalid/Timezone' }, 'en')).rejects.toThrow('Invalid timezone');
    expect(mockSetItem).not.toHaveBeenCalled();
    expect(mockSetSessionItem).not.toHaveBeenCalled();
    expect(mockSetQueryData).not.toHaveBeenCalled();
  });
});
