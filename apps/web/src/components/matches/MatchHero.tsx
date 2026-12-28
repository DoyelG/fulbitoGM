'use client'

import Image from 'next/image'
import { useTranslation } from 'react-i18next'
import type { Match } from '@fulbito/types'
import { TrophyIcon } from '@heroicons/react/24/solid'
import { formatLongMatchDate, parseMatchDate } from '@fulbito/utils'
import { useDateLocale } from '@/hooks/use-date-locale'

type Props = {
  match: Match
  tournamentPhotoUrl: string | null
}

function Badge({ children, className = '' }: { children: string; className?: string }) {
  return (
    <span className={`rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-bold text-white ${className}`}>
      {children}
    </span>
  )
}

function TeamName({ label, highlight }: { label: string; highlight: boolean }) {
  return (
    <p
      className={`min-w-0 flex-1 truncate text-base font-bold sm:text-lg ${highlight ? 'text-white' : 'text-violet-200'}`}
    >
      {label}
    </p>
  )
}

export default function MatchHero({ match, tournamentPhotoUrl }: Props) {
  const { t } = useTranslation()
  const dateLocale = useDateLocale()
  const isDraft = match.status === 'draft'
  const { date } = parseMatchDate(match)
  const winA = !isDraft && match.teamAScore > match.teamBScore
  const winB = !isDraft && match.teamBScore > match.teamAScore

  return (
    <section
      aria-labelledby="match-title"
      className="bg-primary-gradient relative isolate overflow-hidden rounded-2xl px-5 py-4 text-white shadow-lg sm:px-6"
    >
      <div className="flex flex-col items-center gap-2 sm:grid sm:grid-cols-[1fr_minmax(0,auto)_1fr]">
        <span className="relative hidden h-10 w-10 items-center justify-center justify-self-start overflow-hidden rounded-full bg-white/15 ring-1 ring-white/30 sm:flex">
          {tournamentPhotoUrl ? (
            <Image src={tournamentPhotoUrl} alt="" fill unoptimized sizes="40px" className="object-cover" />
          ) : (
            <TrophyIcon className="h-5 w-5 text-violet-100" aria-hidden />
          )}
        </span>
        <h1
          id="match-title"
          className="line-clamp-2 max-w-full text-center text-2xl font-extrabold text-balance first-letter:uppercase sm:line-clamp-none sm:truncate sm:text-2xl"
        >
          {match.name || formatLongMatchDate(date, dateLocale)}
        </h1>
        <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-self-end sm:justify-end">
          <Badge className="max-sm:hidden">{match.type}</Badge>
          {match.isFriendly && <Badge>{t('Amistoso')}</Badge>}
        </div>
      </div>

      <div className="mt-3 flex items-center gap-3 text-center sm:gap-6">
        <TeamName label={t('Equipo A')} highlight={!winB} />
        <p
          className="shrink-0 rounded-xl bg-white/10 px-4 py-1 text-3xl font-extrabold tabular-nums"
          aria-label={
            isDraft
              ? t('Sin resultado todavía')
              : t('Resultado: {{teamAScore}} a {{teamBScore}}', {
                  teamAScore: match.teamAScore,
                  teamBScore: match.teamBScore,
                })
          }
        >
          {isDraft ? '0 – 0' : `${match.teamAScore} – ${match.teamBScore}`}
        </p>
        <TeamName label={t('Equipo B')} highlight={!winA} />
      </div>
    </section>
  )
}
