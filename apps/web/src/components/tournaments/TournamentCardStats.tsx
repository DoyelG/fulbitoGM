'use client'

import type { ComponentType, ReactNode } from 'react'
import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { CalendarDaysIcon, FlagIcon, UserCircleIcon, UsersIcon } from '@heroicons/react/24/outline'
import { worldCupProgress, type PersonalCardStats } from '@fulbito/utils'

type IconType = ComponentType<{ className?: string; 'aria-hidden'?: boolean }>

type Props = {
  tournamentId: string
  personal: boolean
  personalStats?: PersonalCardStats | null
  worldCupGoal?: number | null
  members: number
  playerId: string | null
  playerName: string | null
  nextMatchLabel: string | null
  nextMatchId: string | null
  onNavigate: () => void
  onLinkPlayer: () => void
}

type StatProps = {
  icon: IconType
  children: ReactNode
  muted?: boolean
  href?: string
  ariaLabel?: string
  onNavigate: () => void
  onClick?: () => void
}

const tileClassName =
  'flex min-h-10 min-w-0 items-center gap-2 rounded-lg bg-gray-50 px-3 py-1.5 text-sm ring-1 ring-inset ring-gray-200'
const interactiveClassName =
  'relative z-10 transition-colors hover:bg-primary/5 hover:ring-primary/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary'

function Stat({ icon: Icon, children, muted = false, href, ariaLabel, onNavigate, onClick }: StatProps) {
  const content = (
    <>
      <Icon className={`h-5 w-5 shrink-0 ${href || onClick ? 'text-primary' : 'text-gray-500'}`} aria-hidden />
      <span className={`min-w-0 truncate ${muted ? 'pr-0.5 italic text-gray-700' : 'font-semibold text-gray-900'}`}>
        {children}
      </span>
    </>
  )

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel}
        className={`${tileClassName} ${interactiveClassName} text-left`}
      >
        {content}
      </button>
    )
  }

  if (!href) return <div className={tileClassName}>{content}</div>

  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-label={ariaLabel}
      className={`${tileClassName} ${interactiveClassName}`}
    >
      {content}
    </Link>
  )
}

export default function TournamentCardStats({
  tournamentId,
  personal,
  personalStats,
  worldCupGoal,
  members,
  playerId,
  playerName,
  nextMatchLabel,
  nextMatchId,
  onNavigate,
  onLinkPlayer,
}: Props) {
  const { t } = useTranslation()
  const membersLabel = t('{{count}} jugador', { count: members })
  const linkedPlayerLabel = playerName ?? t('Mi jugador')

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {!personal && (
        <Stat
          icon={UsersIcon}
          href={`/tournaments/${tournamentId}/members`}
          ariaLabel={t('{{membersLabel}}. Ver miembros', { membersLabel })}
          onNavigate={onNavigate}
        >
          {membersLabel}
        </Stat>
      )}
      <Stat
        icon={UserCircleIcon}
        muted={!playerId}
        href={playerId ? (personal ? '/my-history' : `/players/${playerId}`) : undefined}
        ariaLabel={
          playerId
            ? t('Tu jugador: {{linkedPlayerLabel}}. Ver jugador', { linkedPlayerLabel })
            : t('Sin jugador asignado. Vincular jugador')
        }
        onNavigate={onNavigate}
        onClick={playerId ? undefined : onLinkPlayer}
      >
        {playerId ? linkedPlayerLabel : t('Sin asignar')}
      </Stat>
      {personal && (
        <>
          <Stat icon={FlagIcon} muted={worldCupGoal == null} onNavigate={onNavigate}>
            {worldCupGoal != null && personalStats
              ? t('Mundial: {{current}} de {{goal}}', {
                  current: worldCupProgress(personalStats.run, worldCupGoal).current,
                  goal: worldCupGoal,
                })
              : t('Mundial sin objetivo')}
          </Stat>
        </>
      )}
      {!personal && (
        <div className="sm:col-span-2">
          <Stat
            icon={CalendarDaysIcon}
            muted={!nextMatchLabel}
            href={nextMatchId ? `/history/${nextMatchId}` : '/history'}
            ariaLabel={
              nextMatchId
                ? t('Próximo partido: {{nextMatchLabel}}. Ver partido', { nextMatchLabel })
                : t('Próximo partido sin definir. Ver historial')
            }
            onNavigate={onNavigate}
          >
            {nextMatchLabel
              ? t('Próximo partido: {{nextMatchLabel}}', { nextMatchLabel })
              : t('Próximo partido sin definir')}
          </Stat>
        </div>
      )}
    </div>
  )
}
