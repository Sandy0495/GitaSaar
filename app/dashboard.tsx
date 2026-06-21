import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useProgress } from '../context/ProgressContext';
import { ChapterCard } from '../components/ChapterCard';
import { gitaChapters, TOTAL_SHLOKS } from '../data/gitaChapters';
import { colors, spacing, borderRadius } from '../constants/theme';

export default function DashboardScreen() {
  const { user, logout } = useAuth();
  const { getOverallProgress, getTodayChapterSuggestion, continueReading, getChapterProgress, progress } =
    useProgress();
  const router = useRouter();
  const overall = getOverallProgress();
  const today = getTodayChapterSuggestion();
  const lastPos = continueReading();

  async function handleLogout() {
    await logout();
    router.replace('/login');
  }

  return (
    <LinearGradient colors={[colors.gradientStart, colors.gradientMid, colors.gradientEnd]} style={styles.flex}>
      <SafeAreaView style={styles.flex}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Gita Saar 🙏</Text>
            <Text style={styles.subGreeting}>नमस्ते, {user?.name?.split(' ')[0] || 'Seeker'}</Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.iconBtn} onPress={() => router.push('/settings')}>
              <Ionicons name="settings-outline" size={22} color={colors.primaryDark} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn} onPress={handleLogout}>
              <Ionicons name="log-out-outline" size={22} color={colors.primaryDark} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressTitle}>Reading Progress</Text>
            <Text style={styles.progressPercent}>{overall.percent}%</Text>
          </View>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${overall.percent}%` }]} />
          </View>
          <Text style={styles.progressSub}>
            {overall.read} of {overall.total} shloks read
          </Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>18</Text>
            <Text style={styles.statLabel}>अध्याय</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{TOTAL_SHLOKS}</Text>
            <Text style={styles.statLabel}>श्लोक</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{progress.dailyStreak}</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
          </View>
        </View>

        {lastPos && (
          <TouchableOpacity
            style={styles.continueCard}
            onPress={() =>
              router.push(`/chapter/${lastPos.chapterId}?verse=${lastPos.verseIndex}`)
            }
          >
            <Ionicons name="play-circle" size={28} color={colors.primaryDark} />
            <View style={styles.continueText}>
              <Text style={styles.continueTitle}>Continue Reading</Text>
              <Text style={styles.continueSub}>
                Chapter {lastPos.chapterId}, Shlok {lastPos.verseNumber}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.primaryDark} />
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.todayCard}
          onPress={() => router.push(`/chapter/${today.chapterId}`)}
        >
          <Ionicons name="sunny" size={24} color={colors.primaryDark} />
          <View style={styles.continueText}>
            <Text style={styles.continueTitle}>Today's Chapter</Text>
            <Text style={styles.continueSub}>{today.title}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.primaryDark} />
        </TouchableOpacity>

        <FlatList
          data={gitaChapters}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item, index }) => {
            const cp = getChapterProgress(item.id);
            const percent = Math.round((cp.readVerses.length / item.verses.length) * 100);
            return (
              <ChapterCard
                chapter={item}
                index={index}
                progressPercent={percent}
                completed={cp.completed}
                onPress={() => router.push(`/chapter/${item.id}`)}
              />
            );
          }}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  greeting: { fontSize: 22, fontWeight: '800', color: colors.text },
  subGreeting: { fontSize: 14, color: colors.textSecondary, marginTop: 2 },
  headerActions: { flexDirection: 'row', gap: spacing.sm },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.full,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressCard: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: '#FFCCBC',
  },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm },
  progressTitle: { color: colors.textOnLight, fontSize: 15, fontWeight: '700' },
  progressPercent: { color: colors.primaryDark, fontSize: 15, fontWeight: '800' },
  progressBar: {
    height: 8,
    backgroundColor: '#FFE0B2',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: colors.primaryDark, borderRadius: 4 },
  progressSub: { color: colors.textSecondaryOnLight, fontSize: 12, marginTop: spacing.sm, fontWeight: '500' },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FFCCBC',
  },
  statNumber: { fontSize: 18, fontWeight: '800', color: colors.primaryDark },
  statLabel: { fontSize: 11, color: colors.textSecondaryOnLight, marginTop: 2, fontWeight: '600' },
  continueCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.primaryDark,
    gap: spacing.sm,
  },
  todayCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: '#FFCCBC',
    gap: spacing.sm,
  },
  continueText: { flex: 1 },
  continueTitle: { color: colors.textOnLight, fontSize: 15, fontWeight: '700' },
  continueSub: { color: colors.textSecondaryOnLight, fontSize: 13, marginTop: 2 },
  list: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
});
