import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Text, TouchableOpacity } from 'react-native';
import * as ReactNative from 'react-native';

import { ThemeProvider, useTheme } from './ThemeContext';

const mockUseAuth = jest.fn();
const mockUseColorScheme = jest.fn();
const mockUpdateSettings = jest.fn();

jest.mock('../hooks/useUpdateSettings', () => ({
	__esModule: true,
	default: () => mockUpdateSettings,
}));

jest.mock('react-i18next', () => ({
	useTranslation: () => ({
		i18n: { language: 'en', t: (key: string) => key },
	}),
}));

jest.mock('../hooks/useAuth', () => ({
	__esModule: true,
	default: () => mockUseAuth(),
}));

describe('ThemeContext', () => {
	const useColorSchemeSpy = jest.spyOn(ReactNative, 'useColorScheme');

	const renderWithAct = (element: React.ReactElement) => {
		let tree!: ReactTestRenderer.ReactTestRenderer;
		ReactTestRenderer.act(() => {
			tree = ReactTestRenderer.create(element);
		});
		return tree;
	};

	beforeEach(() => {
		jest.clearAllMocks();
		mockUseAuth.mockReturnValue({ user: null });
		mockUpdateSettings.mockResolvedValue({});
		mockUseColorScheme.mockReturnValue('light');
		useColorSchemeSpy.mockImplementation(() => mockUseColorScheme());
	});

	afterAll(() => {
		useColorSchemeSpy.mockRestore();
	});

	it('throws when useTheme is used outside provider', () => {
		const Bad = () => {
			useTheme();
			return null;
		};
		expect(() => renderWithAct(<Bad />)).toThrow('useTheme must be used within a ThemeProvider');
	});

	it('resolves default theme from system scheme', () => {
		mockUseColorScheme.mockReturnValue('dark');

		const Probe = () => {
			const { theme, resolvedTheme } = useTheme();
			return <Text>{`${theme}:${resolvedTheme}`}</Text>;
		};

		const tree = renderWithAct(
			<ThemeProvider>
				<Probe />
			</ThemeProvider>
		);

		expect(tree.root.findByProps({ children: 'default:dark' })).toBeTruthy();
	});

	it('provides dark-theme foregrounds for filled controls', () => {
		mockUseAuth.mockReturnValue({ user: { user_theme: 'dark' } });

		const Probe = () => {
			const { colors } = useTheme();
			return <Text>{`${colors.primary}:${colors.onPrimary}:${colors.secondary}:${colors.onSecondary}`}</Text>;
		};

		const tree = renderWithAct(
			<ThemeProvider>
				<Probe />
			</ThemeProvider>
		);

		expect(tree.root.findByProps({ children: '#60A5FA:#0F172A:#94A3B8:#0F172A' })).toBeTruthy();
	});

	it('applies user preferred theme from auth profile', () => {
		mockUseAuth.mockReturnValue({ user: { user_theme: 'dark' } });

		const Probe = () => {
			const { theme, resolvedTheme } = useTheme();
			return <Text>{`${theme}:${resolvedTheme}`}</Text>;
		};

		const tree = renderWithAct(
			<ThemeProvider>
				<Probe />
			</ThemeProvider>
		);

		expect(tree.root.findByProps({ children: 'dark:dark' })).toBeTruthy();
	});

	it('persists and updates theme state for an authenticated user', async () => {
		mockUseAuth.mockReturnValue({ user: { id: 1, user_theme: 'default' } });
		const Probe = () => {
			const { theme, resolvedTheme, setTheme } = useTheme();
			return (
				<TouchableOpacity onPress={() => setTheme('light')}>
					<Text>{`${theme}:${resolvedTheme}`}</Text>
				</TouchableOpacity>
			);
		};

		const tree = renderWithAct(
			<ThemeProvider>
				<Probe />
			</ThemeProvider>
		);

		const button = tree.root.findByType(TouchableOpacity);
		await ReactTestRenderer.act(async () => {
			await button.props.onPress();
		});

		expect(mockUpdateSettings).toHaveBeenCalledWith({ user_theme: 'light' }, 'en');
		expect(tree.root.findByProps({ children: 'light:light' })).toBeTruthy();
	});

	it('does not apply a theme change if persistence fails', async () => {
		mockUseAuth.mockReturnValue({ user: { id: 1, user_theme: 'default' } });
		mockUpdateSettings.mockRejectedValueOnce(new Error('request failed'));
		const Probe = () => {
			const { theme, setTheme } = useTheme();
			return <TouchableOpacity onPress={() => setTheme('dark')}><Text>{theme}</Text></TouchableOpacity>;
		};
		const tree = renderWithAct(<ThemeProvider><Probe /></ThemeProvider>);

		await ReactTestRenderer.act(async () => {
			await tree.root.findByType(TouchableOpacity).props.onPress();
		});

		expect(tree.root.findByProps({ children: 'default' })).toBeTruthy();
	});
});
