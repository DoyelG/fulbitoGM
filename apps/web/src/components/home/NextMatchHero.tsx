'use client'

import Link from 'next/link'
import { MapPinIcon } from '@heroicons/react/24/outline'
import { formatLongMatchDate, formatMatchClock, matchLocationMapsUrl, parseMatchDate } from '@fulbito/utils'
import { useTranslation } from 'react-i18next'
import { useDateLocale } from '@/hooks/use-date-locale'
import { useNextMatch } from '@/hooks/use-next-match'
import { useHomeStatus } from '@/hooks/use-home-status'

const FOCUS_ON_DARK = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white'

export default function NextMatchHero() {
  const { status } = useHomeStatus()
  const next = useNextMatch()
  const { t } = useTranslation()
  const dateLocale = useDateLocale()

  if (status === 'error') return null

  const { hour } = next ? parseMatchDate(next) : { hour: null }
  const clock = hour === null ? '' : formatMatchClock(hour)

  return (
    <section
      aria-labelledby="next-match-title"
      aria-busy={status === 'loading'}
      className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-r from-primary-dark to-night px-5 py-3 text-white shadow-xl sm:px-8"
    >
      <div aria-live="polite" className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {status === 'loading' && (
          <>
            <span className="sr-only">{t('Cargando el próximo partido…')}</span>
            <div aria-hidden className="h-14 w-64 animate-pulse rounded-xl bg-white/10" />
          </>
        )}
        {status === 'ready' && !next && (
          <>
            <div>
              <h2 id="next-match-title" className="text-xs font-bold tracking-[0.14em] text-violet-200 uppercase">
                {t('Próximo partido')}
              </h2>
              <p className="mt-1 text-lg font-semibold">{t('No hay partido armado')}</p>
            </div>
            <Link
              href="/match"
              className={`inline-flex min-h-11 items-center justify-center rounded-xl bg-secondary px-6 py-2 font-extrabold text-night shadow-lg shadow-secondary/35 transition hover:brightness-110 ${FOCUS_ON_DARK}`}
            >
              {t('Preparar partido')}
            </Link>
          </>
        )}
        {status === 'ready' && next && (
          <>
            <div className="min-w-0">
              <h2 id="next-match-title" className="text-xs font-bold tracking-[0.14em] text-violet-200 uppercase">
                {t('Próximo partido')}
                {next.name ? ` · ${next.name}` : ''}
              </h2>
              <p className="mt-1 text-xl font-extrabold first-letter:uppercase sm:text-2xl">
                {formatLongMatchDate(next.date, dateLocale)}
                {hour !== null && <span className="text-secondary"> · {t('{{clock}}hs', { clock })}</span>}
              </p>
              {next.location && (
                <a
                  href={matchLocationMapsUrl(next.location)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`mt-1.5 inline-flex min-h-6 items-center gap-1 rounded text-sm text-violet-200 underline-offset-4 hover:text-white hover:underline ${FOCUS_ON_DARK}`}
                >
                  <MapPinIcon aria-hidden className="h-4 w-4 shrink-0" />
                  <span>
                    <span className="font-semibold text-white">{next.location.name}</span>
                    {next.location.street && ` · ${next.location.street}`}
                  </span>
                  <span className="sr-only"> {t('(abre el mapa en una pestaña nueva)')}</span>
                </a>
              )}
            </div>
            <Link
              href={`/history/${next.id}`}
              className={`inline-flex min-h-11 items-center justify-center rounded-xl bg-secondary px-6 py-2 font-extrabold text-night shadow-lg shadow-secondary/35 transition hover:brightness-110 ${FOCUS_ON_DARK}`}
            >
              {t('Ver partido')}
            </Link>
          </>
        )}
      </div>
    </section>
  )
}
