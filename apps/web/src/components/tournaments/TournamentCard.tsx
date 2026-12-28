'use client'

import { useTranslation } from 'react-i18next'
import type { Match, MyTournament } from '@fulbito/types'
import {
  formatMatchDate,
  formatMatchHour,
  isPersonalTournament,
  isTournamentAdminRole,
  parseMatchDate,
  type PersonalCardStats,
} from '@fulbito/utils'
import type { ComponentType } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRightStartOnRectangleIcon,
  ChatBubbleLeftRightIcon,
  CheckCircleIcon,
  InformationCircleIcon,
  PencilSquareIcon,
  TrashIcon,
  TrophyIcon,
} from '@heroicons/react/24/outline'
import { CheckCircleIcon as CheckCircleSolidIcon } from '@heroicons/react/24/solid'
import TournamentCardStats from './TournamentCardStats'
import { ROLE_LABELS, ROLE_STYLES } from './tournament-roles'

type Props = {
  item: MyTournament
  active: boolean
  onActivate: (tournamentId: string) => void
  onEdit: (item: MyTournament) => void
  onDelete: (item: MyTournament) => void
  onLeave: (item: MyTournament) => void
  onLinkPlayer: (item: MyTournament) => void
  nextMatch?: Pick<Match, 'id' | 'date' | 'hasTime'> | null
  playerName?: string | null
  unreadComments?: number
  personalStats?: PersonalCardStats | null
}

function formatNextMatch(match: Pick<Match, 'date' | 'hasTime'>): string {
  const { date, hour } = parseMatchDate(match)
  return hour === null ? formatMatchDate(date) : `${formatMatchDate(date)} · ${formatMatchHour(hour)}`
}

type CardActionProps = {
  label: string
  icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>
  onClick: () => void
  tone?: 'default' | 'danger'
}

const actionClassName =
  'relative z-10 flex h-11 w-11 items-center justify-center rounded-lg sm:h-9 sm:w-9 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary'

function CardAction({ label, icon: Icon, onClick, tone = 'default' }: CardActionProps) {
  const toneClassName =
    tone === 'danger' ? 'text-orange-700 hover:bg-orange-50' : 'text-gray-700 hover:bg-gray-100 hover:text-primary'
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`${actionClassName} ${toneClassName}`}
    >
      <Icon className="h-6 w-6 sm:h-5 sm:w-5" aria-hidden />
    </button>
  )
}

export default function TournamentCard({
  item,
  active,
  onActivate,
  onEdit,
  onDelete,
  onLeave,
  onLinkPlayer,
  nextMatch = null,
  playerName = null,
  unreadComments = 0,
  personalStats = null,
}: Props) {
  const { t } = useTranslation()
  const { tournament, membership } = item
  const isPersonal = isPersonalTournament(tournament)
  const detailHref = isPersonal ? '/my-history' : `/tournaments/${tournament.id}`
  const canEdit = isTournamentAdminRole(membership.role) && !isPersonal
  const canDelete = membership.role === 'OWNER' && !isPersonal

  return (
    <article
      aria-current={active ? 'true' : undefined}
      className={`group relative grid h-full grid-cols-[auto_minmax(0,1fr)] overflow-hidden rounded-xl border bg-white shadow-sm transition-colors sm:grid-cols-[8rem_minmax(0,1fr)_auto] sm:grid-rows-[auto_1fr] ${
        active ? 'border-primary ring-2 ring-primary/30' : 'border-gray-200 hover:border-primary/50'
      }`}
    >
      <div className="relative m-4 mr-0 h-20 w-20 overflow-hidden rounded-lg bg-primary/5 sm:row-span-2 sm:m-0 sm:h-auto sm:w-auto sm:rounded-none">
        {tournament.photoUrl ? (
          <Image src={tournament.photoUrl} alt="" fill unoptimized sizes="128px" className="object-cover" />
        ) : (
          <TrophyIcon className="absolute inset-0 m-auto h-10 w-10 text-primary" aria-hidden />
        )}
      </div>
      <div className="min-w-0 self-center py-4 pl-3 pr-4 sm:self-start sm:px-5 sm:pb-0 sm:pt-5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-lg font-semibold text-gray-900 break-words">
            <Link
              href={detailHref}
              className="rounded after:absolute after:inset-0 after:rounded-xl after:content-[''] group-hover:text-primary group-hover:underline focus:outline-none focus-visible:after:ring-2 focus-visible:after:ring-primary"
            >
              {tournament.name}
            </Link>
          </h2>
          <span
            className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${ROLE_STYLES[membership.role]}`}
          >
            {t(ROLE_LABELS[membership.role])}
          </span>
          {isPersonal && (
            <span className="inline-flex items-center rounded-full bg-secondary/15 px-2 py-0.5 text-xs font-medium text-orange-800 ring-1 ring-inset ring-secondary/40">
              {t('Personal')}
            </span>
          )}
          {unreadComments > 0 && (
            <Link
              href="/profile"
              title={t('{{count}} mensaje sin leer', { count: unreadComments })}
              onClick={() => onActivate(tournament.id)}
              aria-label={t('{{count}} mensaje sin leer. Activar {{tournamentName}} y verlos en tu perfil', {
                count: unreadComments,
                tournamentName: tournament.name,
              })}
              className="relative z-10 inline-flex items-center gap-1 rounded-full bg-secondary/15 px-2 py-0.5 text-xs font-semibold text-orange-800 ring-1 ring-inset ring-secondary/40 hover:bg-secondary/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
            >
              <ChatBubbleLeftRightIcon className="h-4 w-4" aria-hidden />
              {unreadComments > 99 ? '99+' : unreadComments}
            </Link>
          )}
        </div>
        {tournament.description && <p className="mt-1 text-sm text-gray-700">{tournament.description}</p>}
      </div>
      <div className="col-span-2 px-4 pb-4 sm:col-span-1 sm:col-start-2 sm:row-start-2 sm:px-5 sm:pb-5 sm:pt-4">
        <TournamentCardStats
          tournamentId={tournament.id}
          personal={isPersonal}
          personalStats={personalStats}
          worldCupGoal={tournament.worldCupGoal ?? null}
          members={tournament.memberUids.length}
          playerId={membership.playerId}
          playerName={playerName}
          nextMatchLabel={nextMatch ? formatNextMatch(nextMatch) : null}
          nextMatchId={nextMatch?.id ?? null}
          onNavigate={() => {
            if (!active) onActivate(tournament.id)
          }}
          onLinkPlayer={() => onLinkPlayer(item)}
        />
      </div>
      <div className="col-span-2 flex items-center justify-end gap-1 border-t border-gray-100 px-2 py-1 sm:col-span-1 sm:col-start-3 sm:row-span-2 sm:row-start-1 sm:flex-col sm:gap-0.5 sm:self-center sm:border-0 sm:py-0 sm:pl-0 sm:pr-5">
        {active ? (
          <span className={`${actionClassName} text-primary`} title={t('Torneo activo')}>
            <CheckCircleSolidIcon className="h-6 w-6 sm:h-5 sm:w-5" aria-hidden />
            <span className="sr-only">{t('Torneo activo')}</span>
          </span>
        ) : (
          <CardAction
            label={t('Activar {{tournamentName}}', { tournamentName: tournament.name })}
            icon={CheckCircleIcon}
            onClick={() => onActivate(tournament.id)}
          />
        )}
        <Link
          href={detailHref}
          aria-label={t('Ver información de {{tournamentName}}', { tournamentName: tournament.name })}
          title={t('Ver información del torneo')}
          className={`${actionClassName} text-gray-700 hover:bg-gray-100 hover:text-primary`}
        >
          <InformationCircleIcon className="h-6 w-6 sm:h-5 sm:w-5" aria-hidden />
        </Link>
        {canEdit && (
          <CardAction
            label={t('Editar {{tournamentName}}', { tournamentName: tournament.name })}
            icon={PencilSquareIcon}
            onClick={() => onEdit(item)}
          />
        )}
        {canDelete && (
          <CardAction
            label={t('Eliminar {{tournamentName}}', { tournamentName: tournament.name })}
            icon={TrashIcon}
            onClick={() => onDelete(item)}
            tone="danger"
          />
        )}
        {!canDelete && !isPersonal && (
          <CardAction
            label={t('Abandonar {{tournamentName}}', { tournamentName: tournament.name })}
            icon={ArrowRightStartOnRectangleIcon}
            onClick={() => onLeave(item)}
            tone="danger"
          />
        )}
      </div>
    </article>
  )
}
