/**
 * SettingsScreen Component
 * 
 * App settings and preferences screen with theme and language selection
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import Toast from 'react-native-toast-message';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import useAuth from '../../hooks/useAuth';
import useUpdateSettings from '../../hooks/useUpdateSettings';
import CustomButton from '../../components/form/CustomButton';
import ThemeSelector from '../../components/ThemeSelector';
import LanguagePicker from '../../components/LanguagePicker';
import TimezonePicker from '../../components/TimezonePicker';
import AppHeader from '../../components/AppHeader';
import { MainTabParamList } from '../../navigation/AppNavigation';

const SettingsScreen: React.FC = () => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { language } = useLanguage();
  const { logout, user } = useAuth();
  const updateSettings = useUpdateSettings();
  const navigation = useNavigation<BottomTabNavigationProp<MainTabParamList>>();
  const [showLanguagePicker, setShowLanguagePicker] = useState(false);
  const [showTimezonePicker, setShowTimezonePicker] = useState(false);
  const [pushNotificationsEnabled, setPushNotificationsEnabled] = useState(true);
  const [emailNotificationsEnabled, setEmailNotificationsEnabled] = useState(false);

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem('push_notifications_enabled'),
      AsyncStorage.getItem('email_notifications_enabled'),
    ]).then(([pushValue, emailValue]) => {
      if (pushValue !== null) setPushNotificationsEnabled(pushValue === 'true');
      if (emailValue !== null) setEmailNotificationsEnabled(emailValue === 'true');
    }).catch(error => console.error('Failed to load notification preferences:', error));
  }, []);

  const updatePushNotifications = async (value: boolean) => {
    const previousValue = pushNotificationsEnabled;
    setPushNotificationsEnabled(value);
    try {
      await AsyncStorage.setItem('push_notifications_enabled', String(value));
    } catch (error) {
      setPushNotificationsEnabled(previousValue);
      console.error('Failed to save push notification preference:', error);
    }
  };

  const updateEmailNotifications = async (value: boolean) => {
    const previousValue = emailNotificationsEnabled;
    setEmailNotificationsEnabled(value);
    try {
      await AsyncStorage.setItem('email_notifications_enabled', String(value));
    } catch (error) {
      setEmailNotificationsEnabled(previousValue);
      console.error('Failed to save email notification preference:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const getLanguageDisplayName = () => {
    switch (language) {
      case 'fr':
        return 'Français 🇫🇷';
      case 'ar':
        return 'العربية 🇲🇦';
      default:
        return 'English 🇺🇸';
    }
  };

  const handleTimezoneSelect = async (timezone: string) => {
    try {
      await updateSettings({ user_timezone: timezone }, language);
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: t('errors:title', { defaultValue: 'Error' }),
        text2: error?.response?.data?.message || t('settings:preferences.updateError', { defaultValue: 'Failed to update settings' }),
      });
      throw error;
    }
  };

  return (
    <>
      <AppHeader 
        title={t('settings:title')}
        showBackButton={false}
      />
      
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={styles.content}
      >
        {/* Language & Appearance Section */}
        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {t('settings:sections.appearance')}
          </Text>
          
          {/* Language Setting */}
          <TouchableOpacity 
            style={styles.settingRow}
            onPress={() => setShowLanguagePicker(true)}
          >
            <Text style={[styles.settingLabel, { color: colors.text }]}>
              {t('settings:language.title')}
            </Text>
            <View style={styles.languageDisplay}>
              <Text style={[styles.settingValue, { color: colors.textSecondary }]}>
                {getLanguageDisplayName()}
              </Text>
              <Text style={[styles.arrow, { color: colors.textSecondary }]}>
                →
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => setShowTimezonePicker(true)}
          >
            <Text style={[styles.settingLabel, { color: colors.text }]}>
              {t('settings:timezone')}
            </Text>
            <View style={styles.languageDisplay}>
              <Text style={[styles.settingValue, { color: colors.textSecondary }]}>
                {user?.user_timezone || 'UTC'}
              </Text>
              <Text style={[styles.arrow, { color: colors.textSecondary }]}>→</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Theme Section */}
        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <ThemeSelector />
        </View>

        {/* Notifications Section */}
        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {t('settings:sections.notifications')}
          </Text>
          
          <View style={styles.settingRow}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>
              {t('settings:notifications.pushNotifications')}
            </Text>
            <Switch
              value={pushNotificationsEnabled}
              onValueChange={updatePushNotifications}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={'#FFFFFF'}
            />
          </View>
          
          <View style={styles.settingRow}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>
              {t('settings:notifications.emailNotifications')}
            </Text>
            <Switch
              value={emailNotificationsEnabled}
              onValueChange={updateEmailNotifications}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={'#FFFFFF'}
            />
          </View>
        </View>

        {/* Privacy & Security Section */}
        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {t('settings:sections.privacySecurity')}
          </Text>
          
          <TouchableOpacity style={styles.settingRow} onPress={() => navigation.navigate('Profile')}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>
              {t('settings:security.changePassword')}
            </Text>
            <Text style={[styles.arrow, { color: colors.textSecondary }]}>
              →
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.settingRow}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>
              {t('settings:legal.privacyPolicy')}
            </Text>
            <Text style={[styles.arrow, { color: colors.textSecondary }]}>
              →
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.settingRow}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>
              {t('settings:legal.termsOfService')}
            </Text>
            <Text style={[styles.arrow, { color: colors.textSecondary }]}>
              →
            </Text>
          </TouchableOpacity>
        </View>

        {/* About Section */}
        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {t('settings:sections.about')}
          </Text>
          
          <View style={styles.settingRow}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>
              {t('settings:about.version')}
            </Text>
            <Text style={[styles.settingValue, { color: colors.textSecondary }]}>
              1.0.0
            </Text>
          </View>
          
          <TouchableOpacity style={styles.settingRow}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>
              {t('settings:about.appInfo')}
            </Text>
            <Text style={[styles.arrow, { color: colors.textSecondary }]}>
              →
            </Text>
          </TouchableOpacity>
        </View>

        {/* Sign Out Button */}
        <CustomButton
          title={t('settings:actions.signOut')}
          variant="outline"
          onPress={handleLogout}
          fullWidth
          style={styles.logoutButton}
          loadingTitle={t('settings:actions.signOut')}
        />

        {/* Language Picker Modal */}
        <LanguagePicker
          visible={showLanguagePicker}
          onClose={() => setShowLanguagePicker(false)}
        />
        <TimezonePicker
          visible={showTimezonePicker}
          currentTimezone={user?.user_timezone || 'UTC'}
          onClose={() => setShowTimezonePicker(false)}
          onSelect={handleTimezoneSelect}
        />
      </ScrollView>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  section: {
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    padding: 16,
    paddingBottom: 8,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.05)',
  },
  settingLabel: {
    fontSize: 14,
    flex: 1,
  },
  settingValue: {
    fontSize: 14,
  },
  languageDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  arrow: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  logoutButton: {
    marginTop: 16,
  },
});

export default SettingsScreen;
