import AsyncStorage from '@react-native-async-storage/async-storage';
import Keychain from 'react-native-keychain';
import SecureStorageService from './SecureStorageService';

jest.mock('@react-native-async-storage/async-storage', () => ({
	setItem: jest.fn(),
	getItem: jest.fn(),
	removeItem: jest.fn(),
	clear: jest.fn(),
	getAllKeys: jest.fn(),
	multiRemove: jest.fn(),
}));

jest.mock('react-native-keychain', () => ({
	setInternetCredentials: jest.fn(),
	getInternetCredentials: jest.fn(),
	resetInternetCredentials: jest.fn(),
}));

describe('SecureStorageService', () => {
	const asyncStorageMock = AsyncStorage as jest.Mocked<typeof AsyncStorage>;
	const keychainMock = Keychain as jest.Mocked<typeof Keychain>;

	beforeEach(() => {
		jest.clearAllMocks();
	});

	it('returns singleton instance', () => {
		const a = SecureStorageService.getInstance();
		const b = SecureStorageService.getInstance();
		expect(a).toBe(b);
	});

	it('stores secure items in Keychain and rejects when Keychain fails', async () => {
		const service = SecureStorageService.getInstance();

		await service.setSecureItem('token', 'abc');
		expect(keychainMock.setInternetCredentials).toHaveBeenCalledWith('token', 'token', 'abc');

		keychainMock.setInternetCredentials.mockRejectedValueOnce(new Error('keychain fail'));
		await expect(service.setSecureItem('token', 'xyz')).rejects.toThrow('Secure storage is unavailable');
		expect(asyncStorageMock.setItem).not.toHaveBeenCalled();
	});

	it('retrieves secure items from Keychain and rejects when Keychain fails', async () => {
		const service = SecureStorageService.getInstance();

		keychainMock.getInternetCredentials.mockResolvedValueOnce({ password: 'from_keychain' } as any);
		await expect(service.getSecureItem('token')).resolves.toBe('from_keychain');

		keychainMock.getInternetCredentials.mockResolvedValueOnce(false as any);
		await expect(service.getSecureItem('token')).resolves.toBeNull();

		keychainMock.getInternetCredentials.mockRejectedValueOnce(new Error('keychain fail'));
		await expect(service.getSecureItem('token')).rejects.toThrow('Secure storage is unavailable');
		expect(asyncStorageMock.getItem).not.toHaveBeenCalled();
	});

	it('removes secure items from Keychain and rejects when Keychain fails', async () => {
		const service = SecureStorageService.getInstance();

		await service.removeSecureItem('token');
		expect(keychainMock.resetInternetCredentials).toHaveBeenCalledWith({ service: 'token' });

		keychainMock.resetInternetCredentials.mockRejectedValueOnce(new Error('keychain fail'));
		await expect(service.removeSecureItem('token')).rejects.toThrow('Secure storage is unavailable');
		expect(asyncStorageMock.removeItem).not.toHaveBeenCalled();
	});

	it('prefixes session keys and clears known session entries from Keychain', async () => {
		const service = SecureStorageService.getInstance();

		await service.setSessionItem('access_token', 'a1');
		expect(keychainMock.setInternetCredentials).toHaveBeenCalledWith('session_access_token', 'session_access_token', 'a1');

		keychainMock.getInternetCredentials.mockResolvedValueOnce({ password: 'a1' } as any);
		await expect(service.getSessionItem('access_token')).resolves.toBe('a1');
		expect(keychainMock.getInternetCredentials).toHaveBeenCalledWith('session_access_token');

		await service.removeSessionItem('access_token');
		expect(keychainMock.resetInternetCredentials).toHaveBeenCalledWith({ service: 'session_access_token' });

		await service.clearSession();
		expect(keychainMock.resetInternetCredentials).toHaveBeenCalledWith({ service: 'session_access_token' });
		expect(keychainMock.resetInternetCredentials).toHaveBeenCalledWith({ service: 'session_refresh_token' });
		expect(keychainMock.resetInternetCredentials).toHaveBeenCalledWith({ service: 'session_user' });
	});
});

