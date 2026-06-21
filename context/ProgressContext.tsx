import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { gitaChapters, TOTAL_SHLOKS, getChapterById } from '../data/gitaChapters';

export interface ReadingPosition {
  chapterId: number;
  verseIndex: number;
  verseNumber: number;
}

export interface ChapterProgress {
  readVerses: number[];
  completed: boolean;
  lastReadAt?: string;
}

export interface UserProgress {
  chapters: Record<string, ChapterProgress>;
  lastPosition: ReadingPosition | null;
  dailyStreak: number;
  lastReadDate: string | null;
  totalReadCount: number;
}

interface ProgressContextType {
  progress: UserProgress;
  isLoading: boolean;
  markVerseRead: (chapterId: number, verseIndex: number, verseNumber: number) => Promise<void>;
  getChapterProgress: (chapterId: number) => ChapterProgress;
  getOverallProgress: () => { read: number; total: number; percent: number };
  getTodayChapterSuggestion: () => { chapterId: number; title: string };
  continueReading: () => ReadingPosition | null;
}

const ProgressContext = createContext<ProgressContextType | undefined>(undefined);

const PROGRESS_KEY = '@gita_reading_progress';

const emptyProgress: UserProgress = {
  chapters: {},
  lastPosition: null,
  dailyStreak: 0,
  lastReadDate: null,
  totalReadCount: 0,
};

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function yesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<UserProgress>(emptyProgress);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadProgress();
  }, []);

  async function loadProgress() {
    try {
      const stored = await AsyncStorage.getItem(PROGRESS_KEY);
      if (stored) {
        setProgress(JSON.parse(stored));
      }
    } finally {
      setIsLoading(false);
    }
  }

  async function saveProgress(next: UserProgress) {
    setProgress(next);
    await AsyncStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
  }

  const markVerseRead = useCallback(
    async (chapterId: number, verseIndex: number, verseNumber: number) => {
      const chapter = getChapterById(chapterId);
      if (!chapter) return;

      const key = String(chapterId);
      const existing = progress.chapters[key] || { readVerses: [], completed: false };
      const readSet = new Set(existing.readVerses);
      const wasNew = !readSet.has(verseNumber);
      readSet.add(verseNumber);

      const readVerses = Array.from(readSet).sort((a, b) => a - b);
      const completed = readVerses.length >= chapter.verses.length;

      const today = todayKey();
      let dailyStreak = progress.dailyStreak;
      if (wasNew) {
        if (progress.lastReadDate === today) {
          // same day
        } else if (progress.lastReadDate === yesterdayKey()) {
          dailyStreak += 1;
        } else {
          dailyStreak = 1;
        }
      }

      const next: UserProgress = {
        ...progress,
        chapters: {
          ...progress.chapters,
          [key]: {
            readVerses,
            completed,
            lastReadAt: new Date().toISOString(),
          },
        },
        lastPosition: { chapterId, verseIndex, verseNumber },
        dailyStreak: wasNew ? dailyStreak : progress.dailyStreak,
        lastReadDate: wasNew ? today : progress.lastReadDate,
        totalReadCount: wasNew ? progress.totalReadCount + 1 : progress.totalReadCount,
      };

      await saveProgress(next);
    },
    [progress]
  );

  const getChapterProgress = useCallback(
    (chapterId: number): ChapterProgress => {
      return progress.chapters[String(chapterId)] || { readVerses: [], completed: false };
    },
    [progress]
  );

  const getOverallProgress = useCallback(() => {
    const read = progress.totalReadCount;
    const total = TOTAL_SHLOKS;
    const percent = total > 0 ? Math.round((read / total) * 100) : 0;
    return { read, total, percent };
  }, [progress.totalReadCount]);

  const getTodayChapterSuggestion = useCallback(() => {
    const dayOfYear = Math.floor(
      (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
    );
    const chapterIndex = (dayOfYear - 1) % gitaChapters.length;
    const chapter = gitaChapters[chapterIndex];
    return { chapterId: chapter.id, title: chapter.title };
  }, []);

  const continueReading = useCallback(() => progress.lastPosition, [progress.lastPosition]);

  return (
    <ProgressContext.Provider
      value={{
        progress,
        isLoading,
        markVerseRead,
        getChapterProgress,
        getOverallProgress,
        getTodayChapterSuggestion,
        continueReading,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const context = useContext(ProgressContext);
  if (!context) {
    throw new Error('useProgress must be used within ProgressProvider');
  }
  return context;
}
