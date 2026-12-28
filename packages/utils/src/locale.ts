export const SUPPORTED_LOCALES = ['es', 'en'] as const
export type Locale = (typeof SUPPORTED_LOCALES)[number]

export const DEFAULT_LOCALE: Locale = 'es'

const DATE_LOCALES: Record<Locale, string> = { es: 'es-AR', en: 'en-US' }

export function getDateLocale(language: string): string {
  return DATE_LOCALES[isSupportedLocale(language) ? language : DEFAULT_LOCALE]
}

const DEFAULT_PRIORITY = 1
const MIN_PRIORITY = 0
const MAX_PRIORITY = 1

type LanguagePreference = {
  language: string
  priority: number
  position: number
}

export function isSupportedLocale(value?: string | null): value is Locale {
  return SUPPORTED_LOCALES.includes(value as Locale)
}

function parsePriority(parameters: string[]): number {
  for (const parameter of parameters) {
    const [name, rawValue] = parameter.split('=').map((part) => part.trim().toLowerCase())
    if (name !== 'q') continue

    const priority = Number(rawValue)
    const isValidPriority =
      rawValue !== '' && Number.isFinite(priority) && priority >= MIN_PRIORITY && priority <= MAX_PRIORITY
    return isValidPriority ? priority : MIN_PRIORITY
  }

  return DEFAULT_PRIORITY
}

function getPreferredLanguages(acceptLanguageHeader: string): string[] {
  return acceptLanguageHeader
    .split(',')
    .map((entry, position): LanguagePreference => {
      const [languageTag, ...parameters] = entry.split(';').map((part) => part.trim())
      const language = languageTag?.split('-')[0]?.toLowerCase() ?? ''
      return { language, priority: parsePriority(parameters), position }
    })
    .filter(({ language, priority }) => language !== '' && language !== '*' && priority > MIN_PRIORITY)
    .sort((first, second) => second.priority - first.priority || first.position - second.position)
    .map(({ language }) => language)
}

export function resolveLocale(savedLocale?: string, acceptLanguageHeader?: string | null): Locale {
  if (isSupportedLocale(savedLocale)) return savedLocale
  if (!acceptLanguageHeader) return DEFAULT_LOCALE

  return getPreferredLanguages(acceptLanguageHeader).find(isSupportedLocale) ?? DEFAULT_LOCALE
}
