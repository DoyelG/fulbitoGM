'use client'

import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { Match, MatchPlayer } from '@fulbito/types'
import { getMatchMvpName, getTeamScorers } from '@fulbito/utils'
import { usePlayerStore } from '@/store/usePlayerStore'
import MatchPitch from './MatchPitch'
import PlayerAvatar from './PlayerAvatar'

type TeamColumnProps = { label: string; isWinner: boolean; align: 'left' | 'right' }

const BADGE =
  'inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-full bg-white/10 py-1 pr-3 text-sm font-medium text-gray-100'

function TeamColumn({ label, isWinner, align }: TeamColumnProps) {
  return (
    <div className={`min-w-0 ${align === 'right' ? 'text-right' : 'text-left'}`}>
      <p className={`truncate text-sm font-bold sm:text-lg ${isWinner ? 'text-orange-300' : 'text-white'}`}>{label}</p>
    </div>
  )
}

export type ScoreboardResultProps = { match: Match; action?: ReactNode }

export default function ScoreboardResult({ match, action }: ScoreboardResultProps) {
  const { teamAScore: a, teamBScore: b } = match
  const shirtsPlayer = usePlayerStore((state) =>
    match.shirtsResponsibleId ? state.players.find((player) => player.id === match.shirtsResponsibleId) : undefined,
  )
  const mvpPlayer = usePlayerStore((state) =>
    match.mvpId ? state.players.find((player) => player.id === match.mvpId) : undefined,
  )
  const mvpName = getMatchMvpName(match)
  const shirtsName = shirtsPlayer?.name ?? ''
  const { t } = useTranslation()
  const teamALabel = t('Equipo A')
  const teamBLabel = t('Equipo B')
  const goalsText = (goals: number) => t('{{count}} gol', { count: goals })
  const scorersText = (label: string, scorers: MatchPlayer[]) => {
    if (scorers.length === 0) return ''
    const list = scorers.map((p) => `${p.name} ${goalsText(p.goals)}`).join(', ')
    return t('Goles de {{label}}: {{list}}.', { label, list })
  }
  const resultText =
    a === b
      ? t('Empate {{a}} a {{b}}', { a, b })
      : a > b
        ? t('Ganó {{teamALabel}} {{a}} a {{b}}', { teamALabel, a, b })
        : t('Ganó {{teamBLabel}} {{b}} a {{a}}', { teamBLabel, b, a })
  const srSummary = [
    resultText,
    scorersText(teamALabel, getTeamScorers(match.teamA)),
    scorersText(teamBLabel, getTeamScorers(match.teamB)),
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div>
      <p className="sr-only">{srSummary}</p>
      <div aria-hidden className="mx-auto max-w-2xl">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-x-3 sm:gap-x-8">
          <TeamColumn label={teamALabel} isWinner={a > b} align="right" />
          <p className="text-glow-primary text-5xl leading-none font-black tabular-nums sm:text-[3.5rem]">
            {a}
            <span className="mx-2 text-white/35">:</span>
            {b}
          </p>
          <TeamColumn label={teamBLabel} isWinner={b > a} align="left" />
        </div>
      </div>
      <MatchPitch
        className="mt-4"
        wide
        teamA={match.teamA}
        teamB={match.teamB}
        mvpId={match.mvpId}
        goalkeeperIds={match.goalkeeperIds}
      />
      {(mvpName || shirtsPlayer || action) && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {mvpName && (
            <p className={`${BADGE} pl-1`}>
              <PlayerAvatar name={mvpName} photoUrl={mvpPlayer?.photoUrl} onDark />
              <span aria-hidden>⭐</span>
              <span className="truncate">{t('MVP {{mvpName}}', { mvpName })}</span>
            </p>
          )}
          {shirtsPlayer && (
            <p className={`${BADGE} pl-1`}>
              <PlayerAvatar name={shirtsPlayer.name} photoUrl={shirtsPlayer.photoUrl} onDark />
              <span aria-hidden>👕</span>
              <span className="truncate">{t('Utilero: {{shirtsName}}', { shirtsName })}</span>
            </p>
          )}
          {action}
        </div>
      )}
    </div>
  )
}
