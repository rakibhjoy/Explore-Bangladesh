import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import enCommon from './locales/en/common.json';
import enNavigation from './locales/en/navigation.json';
import enDestinations from './locales/en/destinations.json';
import bnCommon from './locales/bn/common.json';
import bnNavigation from './locales/bn/navigation.json';
import bnDestinations from './locales/bn/destinations.json';
import hiCommon from './locales/hi/common.json';
import hiNavigation from './locales/hi/navigation.json';
import hiDestinations from './locales/hi/destinations.json';
import type { Language } from './types';

const STORAGE_KEY = 'explore_bd_language';

function detectDefaultLanguage(): Language {
  try {
    const saved = localStorage.getItem(STORAGE_KEY) as Language | null;
    if (saved && ['bn', 'en', 'hi'].includes(saved)) {
      return saved;
    }
    const browserLang = navigator.language?.toLowerCase() || '';
    if (browserLang.startsWith('bn')) return 'bn';
    if (browserLang.startsWith('hi')) return 'hi';
  } catch {
    // Ignore storage errors
  }
  return 'en';
}

i18n.use(initReactI18next).init({
  resources: {
    en: {
      common: enCommon,
      navigation: enNavigation,
      destinations: enDestinations,
    },
    bn: {
      common: bnCommon,
      navigation: bnNavigation,
      destinations: bnDestinations,
    },
    hi: {
      common: hiCommon,
      navigation: hiNavigation,
      destinations: hiDestinations,
    },
  },
  lng: detectDefaultLanguage(),
  fallbackLng: 'en',
  defaultNS: 'common',
  interpolation: {
    escapeValue: false,
  },
});

export function setAppLanguage(lang: Language) {
  i18n.changeLanguage(lang);
  try {
    localStorage.setItem(STORAGE_KEY, lang);
    document.documentElement.lang = lang;
  } catch {
    // Ignore storage errors
  }
}

export default i18n;

