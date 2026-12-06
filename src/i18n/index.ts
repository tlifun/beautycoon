import i18next from 'i18next';
import type { NumberLocale } from '../core/format';
import en from './locales/en.json';
import ko from './locales/ko.json';

/** Starts i18next synchronously with bundled resources. Korean first, English otherwise. */
export function initI18n(browserLanguage: string): NumberLocale {
  const lng: NumberLocale = browserLanguage.toLowerCase().startsWith('ko') ? 'ko' : 'en';
  i18next
    .init({
      lng,
      fallbackLng: 'ko',
      initAsync: false,
      resources: { ko: { translation: ko }, en: { translation: en } },
      interpolation: { escapeValue: false },
    })
    .catch((error: unknown) => {
      console.error('i18n init failed', error);
    });
  return lng;
}

export const t = i18next.t.bind(i18next);

export function currentLocale(): NumberLocale {
  return i18next.language === 'en' ? 'en' : 'ko';
}
