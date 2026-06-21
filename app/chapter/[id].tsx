import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { getChapterById } from '../../data/gitaChapters';
import { useProgress } from '../../context/ProgressContext';
import { cleanSanskritText, cleanVerseText } from '../../utils/cleanVerseText';
import { speakHindiVerse, stopSpeaking } from '../../services/ttsService';
import { colors, spacing, borderRadius } from '../../constants/theme';

const { width } = Dimensions.get('window');

export default function ChapterScreen() {
  const { id, verse } = useLocalSearchParams<{ id: string; verse?: string }>();
  const router = useRouter();
  const chapter = getChapterById(Number(id));
  const { markVerseRead, getChapterProgress } = useProgress();
  const chapterProgress = chapter ? getChapterProgress(chapter.id) : { readVerses: [], completed: false };
  const initialIndex = verse ? Math.min(Number(verse), (chapter?.verses.length ?? 1) - 1) : 0;
  const [currentIndex, setCurrentIndex] = useState(initialIndex >= 0 ? initialIndex : 0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);

  const currentVerse = chapter?.verses[currentIndex];

  const stopSpeech = useCallback(() => {
    stopSpeaking();
    setIsSpeaking(false);
  }, []);

  const speakVerse = useCallback(
    (index: number) => {
      if (!chapter) return;
      const verse = chapter.verses[index];
      if (!verse) return;

      stopSpeech();
      setIsSpeaking(true);

      speakHindiVerse(verse.number, verse.hindi, {
        onDone: () => {
          setIsSpeaking(false);
          if (autoPlay && index < chapter.verses.length - 1) {
            setCurrentIndex(index + 1);
          }
        },
        onStopped: () => setIsSpeaking(false),
        onError: () => setIsSpeaking(false),
      });
    },
    [chapter, autoPlay, stopSpeech]
  );

  useEffect(() => {
    if (autoPlay && currentVerse) {
      speakVerse(currentIndex);
    }
  }, [currentIndex, autoPlay, currentVerse, speakVerse]);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    if (chapter && currentVerse) {
      markVerseRead(chapter.id, currentIndex, currentVerse.number);
    }
  }, [currentIndex, chapter?.id, currentVerse?.number]);

  if (!chapter) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Chapter not found</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backLink}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  function goToVerse(index: number) {
    stopSpeech();
    setCurrentIndex(index);
  }

  function handlePlayPause() {
    if (isSpeaking) {
      stopSpeech();
    } else {
      speakVerse(currentIndex);
    }
  }

  function handleNext() {
    if (currentIndex < chapter.verses.length - 1) {
      goToVerse(currentIndex + 1);
    }
  }

  function handlePrevious() {
    if (currentIndex > 0) {
      goToVerse(currentIndex - 1);
    }
  }

  function toggleAutoPlay() {
    setAutoPlay((prev) => !prev);
  }

  return (
    <LinearGradient colors={[colors.gradientStart, colors.gradientMid, colors.gradientEnd]} style={styles.flex}>
      <SafeAreaView style={styles.flex}>
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.backBtn} onPress={() => { stopSpeech(); router.back(); }}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <View style={styles.topBarCenter}>
            <Text style={styles.chapterSubtitle}>{chapter.subtitle}</Text>
            <Text style={styles.chapterTitle}>{chapter.title}</Text>
          </View>
          <View style={styles.progressBadge}>
            <Text style={styles.progressText}>
              {currentIndex + 1}/{chapter.verses.length}
            </Text>
          </View>
        </View>

        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              { width: `${((currentIndex + 1) / chapter.verses.length) * 100}%` },
            ]}
          />
        </View>

        <ScrollView contentContainerStyle={styles.verseContainer} showsVerticalScrollIndicator={false}>
          <View style={styles.verseCard}>
            <View style={styles.verseNumberRow}>
              <View style={styles.verseNumberBadge}>
                <Text style={styles.verseNumberText}>श्लोक {currentVerse?.number}</Text>
              </View>
              {isSpeaking && (
                <View style={styles.speakingIndicator}>
                  <Ionicons name="volume-high" size={16} color={colors.primaryDark} />
                  <Text style={styles.speakingText}>सुन रहे हैं...</Text>
                </View>
              )}
            </View>

            <Text style={styles.sanskritText}>{cleanSanskritText(currentVerse?.sanskrit || '')}</Text>
            <View style={styles.divider} />
            <Text style={styles.hindiText}>{cleanVerseText(currentVerse?.hindi || '')}</Text>
          </View>

          <View style={styles.dotsRow}>
            {chapter.verses.map((v, index) => {
              const isRead = chapterProgress.readVerses.includes(v.number);
              return (
                <TouchableOpacity
                  key={index}
                  onPress={() => goToVerse(index)}
                  style={[
                    styles.dot,
                    index === currentIndex && styles.dotActive,
                    isRead && index !== currentIndex && styles.dotRead,
                  ]}
                />
              );
            })}
          </View>
        </ScrollView>

        <View style={styles.controls}>
          <TouchableOpacity
            style={[styles.controlBtn, currentIndex === 0 && styles.controlBtnDisabled]}
            onPress={handlePrevious}
            disabled={currentIndex === 0}
          >
            <Ionicons name="play-skip-back" size={28} color={currentIndex === 0 ? '#BDBDBD' : colors.primaryDark} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.playBtn} onPress={handlePlayPause}>
            <LinearGradient
              colors={[colors.primary, colors.secondary]}
              style={styles.playBtnInner}
            >
              <Ionicons
                name={isSpeaking ? 'pause' : 'play'}
                size={36}
                color={colors.text}
              />
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.controlBtn, currentIndex === chapter.verses.length - 1 && styles.controlBtnDisabled]}
            onPress={handleNext}
            disabled={currentIndex === chapter.verses.length - 1}
          >
            <Ionicons
              name="play-skip-forward"
              size={28}
              color={currentIndex === chapter.verses.length - 1 ? '#BDBDBD' : colors.primaryDark}
            />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.autoPlayBtn, autoPlay && styles.autoPlayBtnActive]}
          onPress={toggleAutoPlay}
        >
          <Ionicons
            name={autoPlay ? 'repeat' : 'repeat-outline'}
            size={18}
            color={autoPlay ? colors.primaryDark : colors.textSecondaryOnLight}
          />
          <Text style={[styles.autoPlayText, autoPlay && styles.autoPlayTextActive]}>
            {autoPlay ? 'Auto-play ON' : 'Auto-play OFF'}
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  errorContainer: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: { color: colors.text, fontSize: 18 },
  backLink: { color: colors.primary, marginTop: spacing.md },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarCenter: {
    flex: 1,
    alignItems: 'center',
  },
  chapterSubtitle: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  chapterTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  progressBadge: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },
  progressText: {
    color: colors.primaryDark,
    fontSize: 12,
    fontWeight: '700',
  },
  progressBar: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.45)',
    marginHorizontal: spacing.lg,
    borderRadius: 2,
    marginBottom: spacing.md,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 2,
  },
  verseContainer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    flexGrow: 1,
  },
  verseCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: '#FFCCBC',
    minHeight: width * 0.7,
  },
  verseNumberRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  verseNumberBadge: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },
  verseNumberText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
  },
  speakingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  speakingText: {
    color: colors.primaryDark,
    fontSize: 12,
    fontWeight: '600',
  },
  sanskritText: {
    color: colors.textSecondaryOnLight,
    fontSize: 16,
    lineHeight: 28,
    fontStyle: 'italic',
    marginBottom: spacing.md,
  },
  divider: {
    height: 1,
    backgroundColor: '#FFCCBC',
    marginVertical: spacing.md,
  },
  hindiText: {
    color: colors.textOnLight,
    fontSize: 20,
    lineHeight: 34,
    fontWeight: '500',
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: spacing.lg,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.45)',
  },
  dotActive: {
    backgroundColor: colors.primary,
    width: 20,
  },
  dotRead: {
    backgroundColor: colors.success,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    gap: spacing.xl,
  },
  controlBtn: {
    width: 52,
    height: 52,
    borderRadius: borderRadius.full,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlBtnDisabled: {
    opacity: 0.4,
  },
  playBtn: {
    elevation: 6,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  playBtnInner: {
    width: 72,
    height: 72,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  autoPlayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#FFCCBC',
  },
  autoPlayBtnActive: {
    borderColor: colors.primaryDark,
    backgroundColor: '#FFF8F0',
  },
  autoPlayText: {
    color: colors.textOnLight,
    fontSize: 14,
    fontWeight: '600',
  },
  autoPlayTextActive: {
    color: colors.primaryDark,
  },
});
