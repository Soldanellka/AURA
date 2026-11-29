import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from './en.json';
import sk from './sk.json';

export const LANGUAGES = ['en', 'sk'] as const;
export type Language = (typeof LANGUAGES)[number];

export const resources = { en: { translation: en }, sk: { translation: sk } } as const;

/** Picks a supported language from a list of device locales (e.g. ["sk-SK", "en-US"]). */
export function pickLanguage(locales: readonly string[]): Language {
  for (const l of locales) {
    const code = l.toLowerCase().split(/[-_]/)[0];
    if ((LANGUAGES as readonly string[]).includes(code)) return code as Language;
  }
  return 'en';
}

const i18n = createInstance();
let started = false;

export function initI18n(lng: Language = 'en'): typeof i18n {
  if (!started) {
    started = true;
    void i18n.use(initReactI18next).init({
      resources,
      lng,
      fallbackLng: 'en',
      // Option ids such as "MIT preservatives" are keys; keep ":" usable inside values.
      nsSeparator: false,
      interpolation: { escapeValue: false },
      returnNull: false,
      initAsync: false,
    });
  }
  return i18n;
}

export default i18n;
