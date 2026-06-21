import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Switch,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  getReminderSettings,
  saveReminderSettings,
  formatReminderTime,
  ReminderSettings,
} from '../services/reminderService';
import { colors, spacing, borderRadius } from '../constants/theme';

const HOURS = Array.from({ length: 24 }, (_, i) => i);

export default function SettingsScreen() {
  const router = useRouter();
  const [settings, setSettings] = useState<ReminderSettings>({
    enabled: false,
    hour: 7,
    minute: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getReminderSettings().then((s) => {
      setSettings(s);
      setLoading(false);
    });
  }, []);

  async function toggleEnabled(value: boolean) {
    const next = { ...settings, enabled: value };
    setSettings(next);
    await saveReminderSettings(next);
    if (value) {
      Alert.alert('Reminder Set', `Daily reminder at ${formatReminderTime(next.hour, next.minute)}`);
    }
  }

  async function changeHour(hour: number) {
    const next = { ...settings, hour };
    setSettings(next);
    if (next.enabled) {
      await saveReminderSettings(next);
    }
  }

  return (
    <LinearGradient colors={[colors.gradientStart, colors.gradientMid, colors.gradientEnd]} style={styles.flex}>
      <SafeAreaView style={styles.flex}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Settings</Text>
          <View style={styles.backBtn} />
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.card}>
            <View style={styles.row}>
              <View style={styles.rowText}>
                <Ionicons name="notifications" size={22} color={colors.accent} />
                <View style={styles.rowLabels}>
                  <Text style={styles.rowTitle}>Daily Reminder</Text>
                  <Text style={styles.rowSub}>
                    {settings.enabled
                      ? `Every day at ${formatReminderTime(settings.hour, settings.minute)}`
                      : 'Get notified to read Gita daily'}
                  </Text>
                </View>
              </View>
              {!loading && (
                <Switch
                  value={settings.enabled}
                  onValueChange={toggleEnabled}
                  trackColor={{ false: colors.card, true: colors.primary }}
                  thumbColor={colors.text}
                />
              )}
            </View>
          </View>

          {settings.enabled && (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Reminder Time</Text>
              <View style={styles.timeGrid}>
                {HOURS.filter((h) => h >= 5 && h <= 21).map((hour) => (
                  <TouchableOpacity
                    key={hour}
                    style={[styles.timeChip, settings.hour === hour && styles.timeChipActive]}
                    onPress={() => changeHour(hour)}
                  >
                    <Text
                      style={[styles.timeChipText, settings.hour === hour && styles.timeChipTextActive]}
                    >
                      {formatReminderTime(hour, 0)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          <View style={styles.infoCard}>
            <Ionicons name="volume-high" size={20} color={colors.primaryDark} />
            <Text style={styles.infoText}>
              For more natural Hindi voice, install Google Text-to-Speech from Play Store and download Hindi (India) voice data in phone Settings → Text-to-speech.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 18, fontWeight: '700', color: colors.text },
  content: { padding: spacing.lg, gap: spacing.md },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: '#FFCCBC',
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowText: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: spacing.md },
  rowLabels: { flex: 1 },
  rowTitle: { color: colors.textOnLight, fontSize: 16, fontWeight: '700' },
  rowSub: { color: colors.textMutedOnLight, fontSize: 13, marginTop: 2 },
  sectionTitle: { color: colors.textSecondaryOnLight, fontSize: 14, fontWeight: '600', marginBottom: spacing.md },
  timeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  timeChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: '#FFF8F0',
    borderWidth: 1,
    borderColor: '#FFCCBC',
  },
  timeChipActive: { backgroundColor: colors.primaryDark, borderColor: colors.primaryDark },
  timeChipText: { color: colors.textSecondaryOnLight, fontSize: 13, fontWeight: '600' },
  timeChipTextActive: { color: colors.text },
  infoCard: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: '#FFCCBC',
  },
  infoText: { flex: 1, color: colors.textMutedOnLight, fontSize: 13, lineHeight: 20 },
});
