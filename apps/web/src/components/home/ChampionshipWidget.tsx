'use client'

import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { CHAMPIONSHIP_THRESHOLD, onlyFinalMatches, pickChampionshipProgress, pickStreakLeaders } from '@fulbito/utils'
import { useMatchStore } from '@/store/useMatchStore'
import { usePlayerStore } from '@/store/usePlayerStore'
import { useHomeStatus } from '@/hooks/use-home-status'
import ChampionshipChasers from './ChampionshipChasers'
import ChampionshipLosingStreaks from './ChampionshipLosingStreaks'
import ChampionshipTrack from './ChampionshipTrack'
import PlayerAvatar from './PlayerAvatar'
import WidgetCard from './WidgetCard'
import WidgetError from './WidgetError'
import WidgetSkeleton from './WidgetSkeleton'

const CHASER_LIMIT = 3
const LOSING_LIMIT = 3

export default function ChampionshipWidget() {
  const { t } = useTranslation()
  const players = usePlayerStore((s) => s.players)
  const matches = useMatchStore((s) => s.matches)
  const { status, retry } = useHomeStatus()
  const progress = useMemo(() => pickChampionshipProgress(players, onlyFinalMatches(matches)), [players, matches])
  const leaders = useMemo(
    () => pickStreakLeaders(players, matches, { winLimit: CHASER_LIMIT + 1, lossLimit: LOSING_LIMIT }),
    [players, matches],
  )
  const chasers = useMemo(
    () => leaders.winning.filter((l) => l.playerId !== progress?.playerId).slice(0, CHASER_LIMIT),
    [leaders, progress],
  )
  const streak = progress?.streak ?? 0
  const shown = Math.min(streak, CHAMPIONSHIP_THRESHOLD)
  const left = CHAMPIONSHIP_THRESHOLD - streak
  const remaining = left <= 0 ? t('¡Salió campeón!') : t('Le falta {{count}} victoria', { count: left })
  const trackLabel = t('Progreso al campeonato: {{shown}} de {{CHAMPIONSHIP_THRESHOLD}} victorias', {
    shown,
    CHAMPIONSHIP_THRESHOLD,
  })

  return (
    <WidgetCard
      id="championship"
      emoji="🏆"
      tone="primary"
      title={t('Carrera al campeonato')}
      href="/awards"
      linkLabel={t('Ver premios')}
      busy={status === 'loading'}
      fill
    >
      {status === 'loading' && <WidgetSkeleton rows={3} />}
      {status === 'error' && <WidgetError onRetry={retry} />}
      {status === 'ready' && (
        <div className="flex flex-1 flex-col justify-between gap-2">
          <div className="space-y-2.5">
            {progress ? (
              <div className="flex min-w-0 items-center gap-3 rounded-xl bg-gradient-to-br from-primary/5 to-primary/10 px-3 py-2.5">
                <PlayerAvatar name={progress.playerName} photoUrl={progress.playerPhotoUrl} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-lg font-bold text-gray-900">{progress.playerName}</p>
                  <p className="text-sm text-gray-700">
                    {progress.isChampion ? <strong>{remaining}</strong> : remaining}
                  </p>
                </div>
                <p aria-hidden className="shrink-0 leading-none">
                  <span className="text-4xl font-black text-primary tabular-nums">{shown}</span>
                  <span className="text-lg font-bold text-gray-600">/{CHAMPIONSHIP_THRESHOLD}</span>
                </p>
              </div>
            ) : (
              <p className="text-sm text-gray-600">{t('Nadie viene ganando seguido todavía.')}</p>
            )}
            <ChampionshipTrack streak={streak} label={trackLabel} />
          </div>
          <ChampionshipChasers chasers={chasers} />
          <ChampionshipLosingStreaks streaks={leaders.losing} />
        </div>
      )}
    </WidgetCard>
  )
}
