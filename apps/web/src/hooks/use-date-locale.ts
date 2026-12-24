import { useTranslation } from 'react-i18next'
import { DEFAULT_LOCALE, isSupportedLocale, type Locale } from '@fulbito/utils'

const DATE_LOCALES: Record<Locale, string> = { es: 'es-AR', en: 'en-US' }

export function useDateLocale(): string {
  const { i18n } = useTranslation()
  return DATE_LOCALES[isSupportedLocale(i18n.language) ? i18n.language : DEFAULT_LOCALE]
}
