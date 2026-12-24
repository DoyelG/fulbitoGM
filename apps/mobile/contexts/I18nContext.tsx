import type { Locale } from '@fulbito/utils'
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { I18nextProvider } from 'react-i18next'

import { getI18nInstance } from '@/lib/i18n/i18n'
import { loadLocale, saveLocale } from '@/lib/i18n/locale-storage'

type LocaleContextValue = {
  locale: Locale
  setLocale: (locale: Locale) => void
}

const LocaleContext = createContext<LocaleContextValue | null>(null)

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale | null>(null)

  useEffect(() => {
    let isMounted = true
    loadLocale().then((loadedLocale) => {
      if (isMounted) setLocaleState(loadedLocale)
    })
    return () => {
      isMounted = false
    }
  }, [])

  const setLocale = useCallback((newLocale: Locale) => {
    setLocaleState(newLocale)
    void saveLocale(newLocale)
  }, [])

  const contextValue = useMemo(() => (locale ? { locale, setLocale } : null), [locale, setLocale])

  if (!locale || !contextValue) return null

  return (
    <LocaleContext.Provider value={contextValue}>
      <I18nextProvider i18n={getI18nInstance(locale)}>{children}</I18nextProvider>
    </LocaleContext.Provider>
  )
}

export function useLocale(): LocaleContextValue {
  const context = useContext(LocaleContext)
  if (!context) throw new Error('useLocale must be used within I18nProvider')
  return context
}
