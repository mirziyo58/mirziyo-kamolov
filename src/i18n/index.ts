import type { Language, Translations } from './types';
import { uz } from './uz';
import { en } from './en';
import { ru } from './ru';

export type { Language, Translations };

export const LANGUAGES: { code: Language; label: string }[] = [
  { code: 'uz', label: 'UZ' },
  { code: 'en', label: 'EN' },
  { code: 'ru', label: 'RU' },
];

export const translations: Record<Language, Translations> = {
  uz,
  en,
  ru,
};

export const DEFAULT_LANGUAGE: Language = 'uz';
