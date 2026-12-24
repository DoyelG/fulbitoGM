import { createInstance, type i18n } from 'i18next'
import en from '@/locales/en/translation.json'
import es from '@/locales/es/translation.json'
import { DEFAULT_LOCALE, type Locale } from '@fulbito/utils'

const RESOURCES = {
  es: { translation: es },
  en: { translation: en },
}

const instancesByLocale = new Map<Locale, i18n>()

export function createI18nInstance(locale: Locale): i18n {
  const i18nInstance = createInstance()
  void i18nInstance.init({
    lng: locale,
    fallbackLng: DEFAULT_LOCALE,
    resources: RESOURCES,
    initAsync: false,
    interpolation: { escapeValue: false },
    keySeparator: false,
    nsSeparator: false,
    returnNull: false,
  })
  return i18nInstance
}

export function getI18nInstance(locale: Locale): i18n {
  const cachedInstance = instancesByLocale.get(locale)
  if (cachedInstance) return cachedInstance

  const newInstance = createI18nInstance(locale)
  instancesByLocale.set(locale, newInstance)
  return newInstance
}
