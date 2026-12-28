'use client'

import type { TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'
import type { Match, MatchPlayer, Player } from '@fulbito/types'
import Link from 'next/link'
import { formatMatchHour, oneDecimal, parseMatchDate, teamTotals, winProbabilityA } from '@fulbito/utils'
import { CalendarIcon, ClockIcon, MapPinIcon, UserGroupIcon } from '@heroicons/react/24/outline'
import { FaTshirt } from 'react-icons/fa'
import MatchLocationLink from '@/components/MatchLocationLink'
import { buildMatchImageData } from '@/lib/match-image-data'
import CopyMatchImageButton from './CopyMatchImageButton'
import DetailSection from './DetailSection'

type Props = {
  match: Match | null
  tournamentPhotoUrl: string | null
  today: string
  playerById: Map<string, Player>
  onOpenMatch: () => void
}

const DAY_IN_MS = 24 * 60 * 60 * 1000
const monthFormatter = new Intl.DateTimeFormat('es-AR', { month: 'short', timeZone: 'UTC' })
const longMonthFormatter = new Intl.DateTimeFormat('es-AR', { month: 'long', timeZone: 'UTC' })
const weekdayFormatter = new Intl.DateTimeFormat('es-AR', { weekday: 'long', timeZone: 'UTC' })

function daysUntil(day: string, today: string): number {
  return Math.round((Date.parse(`${day}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / DAY_IN_MS)
}

function countdownLabel(days: number, t: TFunction): string {
  if (days <= 0) return t('Hoy')
  if (days === 1) return t('Mañana')
  return t('En {{count}} día', { count: days })
}

function TeamStat({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="flex items-center gap-1 text-gray-900" title={label}>
      <dt>
        <span aria-hidden>{icon}</span>
        <span className="sr-only">{label}</span>
      </dt>
      <dd>{value}</dd>
    </div>
  )
}

type TeamPreviewProps = {
  title: string
  players: MatchPlayer[]
  skill: number
  physical: number
  winProbability: number
  goalkeeperIds: Set<string>
  color: 'primary' | 'secondary'
}

function TeamPreview({ title, players, skill, physical, winProbability, goalkeeperIds, color }: TeamPreviewProps) {
  const { t } = useTranslation()
  return (
    <div className="min-w-0 flex-1 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <h3 className={`mb-3 text-center font-semibold ${color === 'primary' ? 'text-primary' : 'text-orange-700'}`}>
        {title}
      </h3>
      {players.length === 0 ? (
        <p className="mb-3 text-center text-sm italic text-gray-700">{t('Sin jugadores')}</p>
      ) : (
        <ul className="mb-3 grid gap-2">
          {players.map((player) => (
            <li key={player.id}>
              <Link
                href={`/players/${player.id}`}
                className="block rounded bg-gray-50 px-3 py-2 text-center transition-colors hover:bg-gray-100 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <strong>{player.name}</strong>
                {goalkeeperIds.has(player.id) && (
                  <span className="ml-1.5" title={t('Arquero')} role="img" aria-label={t('Arquero')}>
                    🧤
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
      <dl className="flex flex-wrap justify-center gap-x-5 gap-y-1 rounded bg-gray-100 px-3 py-2 text-sm font-semibold">
        <TeamStat icon="🧠" label={t('Total habilidad')} value={String(oneDecimal(skill))} />
        <TeamStat icon="💪" label={t('Total físico')} value={String(oneDecimal(physical))} />
        <TeamStat icon="🏆" label={t('Probabilidad de victoria')} value={`${winProbability}%`} />
      </dl>
    </div>
  )
}

export default function NextMatchPanel({ match, tournamentPhotoUrl, today, playerById, onOpenMatch }: Props) {
  const { t } = useTranslation()
  if (!match) {
    return (
      <DetailSection id="next-match-title" title={t('Próximo partido')} icon={CalendarIcon}>
        <p className="text-sm italic text-gray-700">{t('Todavía no hay un próximo partido definido.')}</p>
      </DetailSection>
    )
  }

  const { date, hour } = parseMatchDate(match)
  const matchDay = new Date(`${date}T00:00:00Z`)
  const playersCount = match.teamA.length + match.teamB.length
  const goalkeeperIds = new Set(match.goalkeeperIds ?? [])
  const totalsA = teamTotals(match.teamA, playerById)
  const totalsB = teamTotals(match.teamB, playerById)
  const probabilityA = winProbabilityA(totalsA, totalsB)
  const shirtsName = match.shirtsResponsibleId ? playerById.get(match.shirtsResponsibleId)?.name : undefined
  const imageData = buildMatchImageData(match, playerById, tournamentPhotoUrl)

  return (
    <DetailSection
      id="next-match-title"
      title={t('Próximo partido')}
      icon={CalendarIcon}
      action={
        <div className="flex items-center gap-4">
          <CopyMatchImageButton data={imageData} />
          <Link
            href={`/history/${match.id}`}
            onClick={onOpenMatch}
            className="rounded text-sm font-medium text-primary hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {t('Ver partido')}
          </Link>
        </div>
      }
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
        <p className="rounded-xl border border-primary/30 px-3 py-2 text-center text-base font-semibold text-gray-900 sm:hidden">
          {t('{{day}} de {{month}}', {
            day: `${weekdayFormatter.format(matchDay)} ${matchDay.getUTCDate()}`,
            month: longMonthFormatter.format(matchDay),
          })}
        </p>
        <div
          className="hidden w-16 shrink-0 flex-col items-center justify-center rounded-xl border border-primary/30 px-2 py-1 text-primary sm:flex"
          aria-hidden
        >
          <span className="text-[11px] font-semibold uppercase leading-tight">
            {monthFormatter.format(matchDay).replace('.', '')}
          </span>
          <span className="text-2xl font-bold leading-none text-gray-900">{matchDay.getUTCDate()}</span>
          <span className="text-[11px] capitalize leading-tight text-gray-700">
            {weekdayFormatter.format(matchDay)}
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-lg font-semibold text-gray-900">{match.name || t('Partido')}</p>
            <span className="rounded-full bg-secondary/15 px-2 py-0.5 text-xs font-semibold text-orange-800">
              {countdownLabel(daysUntil(date, today), t)}
            </span>
          </div>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-gray-800">
            {hour !== null && (
              <li className="flex items-center gap-1.5">
                <ClockIcon className="h-4 w-4 text-gray-500" aria-hidden />
                {formatMatchHour(hour)}
              </li>
            )}
            {match.location && (
              <li className="flex items-center gap-1.5">
                <MapPinIcon className="h-4 w-4 text-gray-500" aria-hidden />
                <MatchLocationLink location={match.location} />
              </li>
            )}
            <li className="flex items-center gap-1.5">
              <UserGroupIcon className="h-4 w-4 text-gray-500" aria-hidden />
              {match.type} · {t('{{count}} confirmado', { count: playersCount })}
            </li>
            <li className="flex items-center gap-1.5">
              <FaTshirt className="h-4 w-4 text-gray-500" aria-hidden />
              <span>
                {t('Lava las remeras: {{responsible}}', {
                  responsible: shirtsName || t('sin asignar'),
                })}
              </span>
            </li>
          </ul>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <TeamPreview
          title={t('Equipo A')}
          players={match.teamA}
          skill={totalsA.skill}
          physical={totalsA.physical}
          winProbability={probabilityA}
          goalkeeperIds={goalkeeperIds}
          color="primary"
        />
        <TeamPreview
          title={t('Equipo B')}
          players={match.teamB}
          skill={totalsB.skill}
          physical={totalsB.physical}
          winProbability={100 - probabilityA}
          goalkeeperIds={goalkeeperIds}
          color="secondary"
        />
      </div>
    </DetailSection>
  )
}
