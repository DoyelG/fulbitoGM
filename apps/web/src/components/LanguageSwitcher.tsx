'use client'

import { useTranslation } from 'react-i18next'
import { useTransition } from 'react'
import { setLocale } from '@/lib/i18n/set-locale'
import { SUPPORTED_LOCALES, type Locale } from '@fulbito/utils'

const LOCALE_NAMES: Record<Locale, string> = {
  es: 'Español',
  en: 'English',
}

type LanguageSwitcherProps = {
  tone?: 'onDark' | 'onLight'
}

const TONE_CLASSES = {
  onDark: {
    base: 'text-white focus-visible:ring-white',
    active: 'bg-white/20',
    inactive: 'hover:bg-white/10',
  },
  onLight: {
    base: 'text-gray-700 focus-visible:ring-primary',
    active: 'bg-primary/15 text-primary',
    inactive: 'hover:bg-gray-100',
  },
} as const

export default function LanguageSwitcher({ tone = 'onDark' }: LanguageSwitcherProps) {
  const { t, i18n } = useTranslation()
  const [isPending, startTransition] = useTransition()
  const toneClasses = TONE_CLASSES[tone]

  const changeLocale = (locale: Locale) => {
    if (locale === i18n.language) return

    startTransition(async () => {
      await setLocale(locale)
    })
  }

  return (
    <div role="group" aria-label={t('Idioma')} aria-busy={isPending} className="flex items-center gap-1">
      {SUPPORTED_LOCALES.map((locale) => (
        <button
          key={locale}
          type="button"
          lang={locale}
          aria-label={LOCALE_NAMES[locale]}
          aria-pressed={locale === i18n.language}
          disabled={isPending}
          onClick={() => changeLocale(locale)}
          className={`rounded px-2 py-1 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:opacity-50 ${toneClasses.base} ${
            locale === i18n.language ? toneClasses.active : toneClasses.inactive
          }`}
        >
          {locale.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
