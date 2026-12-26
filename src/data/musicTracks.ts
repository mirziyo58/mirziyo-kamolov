import type { Language } from '../i18n';

export interface MusicTrack {
  id: string;
  title: Record<Language, string>;
  artist: Record<Language, string>;
  /** Replace with a copyright-free direct MP3 URL later if desired */
  audioUrl?: string;
  /** Gentle ambient synth chord notes (Hz) used when audioUrl is omitted */
  notes: number[];
  durationLabel: string;
  accent: string;
}

/**
 * Slots reserved for copyright-free music.
 * Playback never starts automatically — user must press Play.
 */
export const MUSIC_TRACKS: MusicTrack[] = [
  {
    id: 'night-coding',
    title: {
      uz: 'Tungi Kod (Namuna)',
      en: 'Night Coding (Sample)',
      ru: 'Ночной код (Образец)',
    },
    artist: {
      uz: 'Mirziyo OS Ambient',
      en: 'Mirziyo OS Ambient',
      ru: 'Mirziyo OS Ambient',
    },
    notes: [220, 261.63, 329.63, 392.0],
    durationLabel: '∞',
    accent: '#7667FF',
  },
  {
    id: 'cyber-rain',
    title: {
      uz: 'Neon Yomg‘ir (Namuna)',
      en: 'Neon Rain (Sample)',
      ru: 'Неоновый дождь (Образец)',
    },
    artist: {
      uz: 'Mirziyo OS Ambient',
      en: 'Mirziyo OS Ambient',
      ru: 'Mirziyo OS Ambient',
    },
    notes: [196.0, 246.94, 293.66, 369.99],
    durationLabel: '∞',
    accent: '#20C8E5',
  },
  {
    id: 'focus-drift',
    title: {
      uz: 'Sokin Fokus (Namuna)',
      en: 'Calm Focus (Sample)',
      ru: 'Спокойный фокус (Образец)',
    },
    artist: {
      uz: 'Mirziyo OS Ambient',
      en: 'Mirziyo OS Ambient',
      ru: 'Mirziyo OS Ambient',
    },
    notes: [174.61, 220.0, 261.63, 329.63],
    durationLabel: '∞',
    accent: '#A78BFA',
  },
];
