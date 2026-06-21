export interface Verse {
  number: number;
  sanskrit: string;
  hindi: string;
}

export interface Chapter {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  totalVerses: number;
  verses: Verse[];
}

import chapter01 from './chapters/chapter-01.json';
import chapter02 from './chapters/chapter-02.json';
import chapter03 from './chapters/chapter-03.json';
import chapter04 from './chapters/chapter-04.json';
import chapter05 from './chapters/chapter-05.json';
import chapter06 from './chapters/chapter-06.json';
import chapter07 from './chapters/chapter-07.json';
import chapter08 from './chapters/chapter-08.json';
import chapter09 from './chapters/chapter-09.json';
import chapter10 from './chapters/chapter-10.json';
import chapter11 from './chapters/chapter-11.json';
import chapter12 from './chapters/chapter-12.json';
import chapter13 from './chapters/chapter-13.json';
import chapter14 from './chapters/chapter-14.json';
import chapter15 from './chapters/chapter-15.json';
import chapter16 from './chapters/chapter-16.json';
import chapter17 from './chapters/chapter-17.json';
import chapter18 from './chapters/chapter-18.json';

export const gitaChapters: Chapter[] = [
  chapter01,
  chapter02,
  chapter03,
  chapter04,
  chapter05,
  chapter06,
  chapter07,
  chapter08,
  chapter09,
  chapter10,
  chapter11,
  chapter12,
  chapter13,
  chapter14,
  chapter15,
  chapter16,
  chapter17,
  chapter18,
] as Chapter[];

export const TOTAL_SHLOKS = gitaChapters.reduce((sum, ch) => sum + ch.verses.length, 0);

export function getChapterById(id: number): Chapter | undefined {
  return gitaChapters.find((chapter) => chapter.id === id);
}

export function getGlobalVerseIndex(chapterId: number, verseNumber: number): number {
  let index = 0;
  for (const chapter of gitaChapters) {
    if (chapter.id === chapterId) {
      const verseIndex = chapter.verses.findIndex((v) => v.number === verseNumber);
      return verseIndex >= 0 ? index + verseIndex : index;
    }
    index += chapter.verses.length;
  }
  return 0;
}

export function getVerseFromGlobalIndex(globalIndex: number): { chapterId: number; verseIndex: number } | null {
  let remaining = globalIndex;
  for (const chapter of gitaChapters) {
    if (remaining < chapter.verses.length) {
      return { chapterId: chapter.id, verseIndex: remaining };
    }
    remaining -= chapter.verses.length;
  }
  return null;
}
