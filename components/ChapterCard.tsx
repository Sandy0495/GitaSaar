import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Chapter } from '../data/gitaChapters';
import { colors, borderRadius, spacing } from '../constants/theme';

interface Props {
  chapter: Chapter;
  onPress: () => void;
  index: number;
  progressPercent?: number;
  completed?: boolean;
}

const cardColors = [
  ['#FF6B35', '#F7931E'],
  ['#E85A24', '#FFB347'],
  ['#C4451C', '#FF8C42'],
  ['#8B4513', '#D2691E'],
  ['#6B2D0F', '#CD853F'],
  ['#4A2C1A', '#B8860B'],
];

export function ChapterCard({ chapter, onPress, index, progressPercent = 0, completed }: Props) {
  const gradient = cardColors[index % cardColors.length];

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.9} style={styles.wrapper}>
      <LinearGradient
        colors={gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        <View style={styles.numberBadge}>
          <Text style={styles.numberText}>{chapter.id}</Text>
        </View>
        <View style={styles.content}>
          <Text style={styles.subtitle}>{chapter.subtitle}</Text>
          <Text style={styles.title}>{chapter.title}</Text>
          <Text style={styles.description} numberOfLines={2}>
            {chapter.description}
          </Text>
          <View style={styles.footer}>
            <Ionicons name="book-outline" size={14} color="rgba(255,255,255,0.8)" />
            <Text style={styles.verseCount}>{chapter.verses.length} श्लोक</Text>
            {completed ? (
              <Ionicons name="checkmark-circle" size={16} color="#90EE90" />
            ) : progressPercent > 0 ? (
              <Text style={styles.progressLabel}>{progressPercent}%</Text>
            ) : null}
            <Ionicons name="chevron-forward" size={16} color="rgba(255,255,255,0.9)" />
          </View>
          {progressPercent > 0 && !completed && (
            <View style={styles.miniBar}>
              <View style={[styles.miniFill, { width: `${progressPercent}%` }]} />
            </View>
          )}
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: spacing.md,
  },
  card: {
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  numberBadge: {
    width: 52,
    height: 52,
    borderRadius: borderRadius.full,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  numberText: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
  },
  content: {
    flex: 1,
  },
  subtitle: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 2,
  },
  title: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
    marginBottom: spacing.xs,
  },
  description: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  verseCount: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    flex: 1,
  },
  progressLabel: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 11,
    fontWeight: '700',
    marginRight: 4,
  },
  miniBar: {
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 2,
    marginTop: spacing.sm,
    overflow: 'hidden',
  },
  miniFill: {
    height: '100%',
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderRadius: 2,
  },
});
