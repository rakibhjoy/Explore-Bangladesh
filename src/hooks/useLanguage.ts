import { useTranslation } from 'react-i18next';
import { setAppLanguage } from '@/i18n';
import type { Language, LocalizedText } from '@/types';
import { getLocalized } from '@/utils/cn';

export function useLanguage() {
  const { i18n } = useTranslation();
  const language = (['bn', 'en', 'hi'].includes(i18n.language) ? i18n.language : 'en') as Language;

  return {
    language,
    setLanguage: setAppLanguage,
    localize: (text?: LocalizedText) => getLocalized(text, language),
  };
}

