'use client'

import { useMemo, type ReactNode } from 'react'
import { I18nextProvider } from 'react-i18next'
import { createI18nInstance } from '@/lib/i18n/i18n'
import type { Locale } from '@fulbito/utils'

type I18nProviderProps = {
  children: ReactNode
  locale: Locale
}

export default function I18nProvider({ children, locale }: I18nProviderProps) {
  const i18n = useMemo(() => createI18nInstance(locale), [locale])

  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
}
