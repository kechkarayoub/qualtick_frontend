import React, { useMemo, useState } from 'react';
import { FlatList, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../contexts/ThemeContext';

interface TimezonePickerProps {
  visible: boolean;
  currentTimezone: string;
  onClose: () => void;
  onSelect: (timezone: string) => Promise<void>;
}

const FALLBACK_TIMEZONES = [
  'Africa/Casablanca', 'America/Los_Angeles', 'America/New_York', 'America/Sao_Paulo',
  'Asia/Dubai', 'Asia/Kolkata', 'Asia/Riyadh', 'Asia/Tokyo', 'Australia/Sydney',
  'Europe/Amsterdam', 'Europe/London', 'Europe/Paris', 'Europe/Rome', 'Europe/Istanbul',
  'Pacific/Auckland', 'UTC',
];

const getTimezoneOptions = (): string[] => {
  const intlWithTimezones = Intl as typeof Intl & {
    supportedValuesOf?: (key: 'timeZone') => string[];
  };
  const values = intlWithTimezones.supportedValuesOf?.('timeZone') || FALLBACK_TIMEZONES;
  return Array.from(new Set(['UTC', ...values])).sort();
};

const TimezonePicker: React.FC<TimezonePickerProps> = ({
  visible,
  currentTimezone,
  onClose,
  onSelect,
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [search, setSearch] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const timezones = useMemo(() => getTimezoneOptions(), []);
  const filteredTimezones = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    const options = normalizedSearch
      ? timezones.filter((timezone) => timezone.toLowerCase().includes(normalizedSearch))
      : timezones;
    return options.includes(currentTimezone) ? options : [currentTimezone, ...options];
  }, [currentTimezone, search, timezones]);

  const selectTimezone = async (timezone: string) => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      await onSelect(timezone);
      setSearch('');
      onClose();
    } catch {
      // The caller reports the save error; keep the picker open for retry.
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>{t('settings:timezone')}</Text>
          <TouchableOpacity onPress={onClose} accessibilityRole="button">
            <Text style={[styles.close, { color: colors.primary }]}>{t('common:app.cancel', { defaultValue: 'Close' })}</Text>
          </TouchableOpacity>
        </View>
        <TextInput
          accessibilityLabel={t('settings:selectTimezone')}
          value={search}
          onChangeText={setSearch}
          placeholder={t('settings:selectTimezone')}
          placeholderTextColor={colors.textSecondary}
          style={[styles.search, { color: colors.text, borderColor: colors.border }]}
        />
        <FlatList
          data={filteredTimezones}
          keyExtractor={(timezone) => timezone}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => (
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityState={{ selected: item === currentTimezone, disabled: isSaving }}
              disabled={isSaving}
              onPress={() => { selectTimezone(item); }}
              style={[styles.option, { borderBottomColor: colors.border }]}
            >
              <Text style={[styles.optionText, { color: colors.text }]}>{item}</Text>
              {item === currentTimezone && <Text style={{ color: colors.primary }}>✓</Text>}
            </TouchableOpacity>
          )}
        />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 16 },
  title: { fontSize: 20, fontWeight: '600' },
  close: { fontSize: 16 },
  search: { marginHorizontal: 16, marginBottom: 8, borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10 },
  option: { minHeight: 48, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: StyleSheet.hairlineWidth },
  optionText: { fontSize: 15 },
});

export default TimezonePicker;
