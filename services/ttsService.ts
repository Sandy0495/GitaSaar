import * as Speech from 'expo-speech';
import { VoiceQuality } from 'expo-speech';
import { cleanVerseText } from '../utils/cleanVerseText';

let cachedVoiceId: string | undefined;

function scoreVoice(voice: Speech.Voice): number {
  const name = voice.name.toLowerCase();
  const lang = voice.language.toLowerCase();
  let score = 0;

  if (!lang.startsWith('hi')) return -1;

  if (name.includes('neural')) score += 50;
  if (name.includes('wave')) score += 45;
  if (name.includes('premium')) score += 40;
  if (name.includes('enhanced')) score += 35;
  if (name.includes('natural')) score += 30;
  if (name.includes('local')) score += 20;
  if (name.includes('google')) score += 15;
  if (name.includes('hindi') || name.includes('india')) score += 10;

  if (voice.quality === VoiceQuality.Enhanced) score += 25;

  return score;
}

export async function getBestHindiVoice(): Promise<string | undefined> {
  if (cachedVoiceId) return cachedVoiceId;

  try {
    const voices = await Speech.getAvailableVoicesAsync();
    const ranked = voices
      .map((voice) => ({ voice, score: scoreVoice(voice) }))
      .filter((item) => item.score >= 0)
      .sort((a, b) => b.score - a.score);

    cachedVoiceId = ranked[0]?.voice.identifier;
  } catch {
    cachedVoiceId = undefined;
  }

  return cachedVoiceId;
}

export interface SpeakOptions {
  onDone?: () => void;
  onStopped?: () => void;
  onError?: () => void;
}

export async function speakHindiVerse(
  verseNumber: number,
  hindiText: string,
  options: SpeakOptions = {}
): Promise<void> {
  const cleaned = cleanVerseText(hindiText);
  const voice = await getBestHindiVoice();
  const textToSpeak = cleaned.startsWith('श्लोक')
    ? cleaned
    : `श्लोक ${verseNumber}। ${cleaned}`;

  Speech.speak(textToSpeak, {
    language: 'hi-IN',
    voice,
    rate: 0.72,
    pitch: 0.95,
    onDone: options.onDone,
    onStopped: options.onStopped,
    onError: options.onError,
  });
}

export function stopSpeaking(): void {
  Speech.stop();
}
