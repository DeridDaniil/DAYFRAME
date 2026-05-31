import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { en } from './en'
import { ru } from './ru'

export const SUPPORTED_LANGUAGES = ['en', 'ru'] as const
export type AppLanguage = (typeof SUPPORTED_LANGUAGES)[number]
export const DEFAULT_LANGUAGE: AppLanguage = 'en'

/**
 * Read the persisted UI language directly from the store key so i18n boots in
 * the right language on first render (no flash). Falls back to English.
 */
function getInitialLanguage(): AppLanguage {
  try {
    const raw = localStorage.getItem('dayframe.store')
    if (raw) {
      const lang = JSON.parse(raw)?.settings?.language
      if (lang === 'en' || lang === 'ru') return lang
    }
  } catch {
    /* localStorage unavailable / corrupted — use the default */
  }
  return DEFAULT_LANGUAGE
}

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    ru: { translation: ru },
  },
  lng: getInitialLanguage(),
  fallbackLng: DEFAULT_LANGUAGE,
  supportedLngs: SUPPORTED_LANGUAGES,
  interpolation: {
    // React already escapes by default.
    escapeValue: false,
  },
})

export default i18n
