import type { TFunction } from 'i18next'
import type { Match, MatchPlayer, Player } from '@fulbito/types'
import {
  formatLongMatchDate,
  formatMatchHour,
  oneDecimal,
  parseMatchDate,
  teamTotals,
  winProbabilityA,
  type TeamTotals,
} from '@fulbito/utils'
import type { MatchImageData, MatchImageTeam } from './match-image'

function imageTeam(
  title: string,
  players: MatchPlayer[],
  totals: TeamTotals,
  winProbability: number,
  goalkeeperIds: Set<string>,
): MatchImageTeam {
  return {
    title,
    players: players.map((player) => ({ name: player.name, isGoalkeeper: goalkeeperIds.has(player.id) })),
    skill: oneDecimal(totals.skill),
    physical: oneDecimal(totals.physical),
    winProbability,
  }
}

export function buildMatchImageData(
  match: Match,
  playerById: Map<string, Player>,
  tournamentPhotoUrl: string | null,
  t: TFunction,
  dateLocale: string,
): MatchImageData {
  const { date, hour } = parseMatchDate(match)
  const formattedDate = formatLongMatchDate(date, dateLocale)
  const playersCount = match.teamA.length + match.teamB.length
  const goalkeeperIds = new Set(match.goalkeeperIds ?? [])
  const totalsA = teamTotals(match.teamA, playerById)
  const totalsB = teamTotals(match.teamB, playerById)
  const probabilityA = winProbabilityA(totalsA, totalsB)
  const shirtsName = match.shirtsResponsibleId ? playerById.get(match.shirtsResponsibleId)?.name : undefined
  return {
    tournamentPhotoUrl,
    name: match.name || t('Partido'),
    dateLabel: `${formattedDate.charAt(0).toUpperCase()}${formattedDate.slice(1)}`,
    hourLabel: hour !== null ? formatMatchHour(hour) : null,
    location: match.location?.name ?? null,
    address: match.location?.street ?? null,
    typeLabel: `${match.type} · ${t('{{count}} confirmado', { count: playersCount })}`,
    shirtsName: shirtsName ?? null,
    teamA: imageTeam(t('Equipo A'), match.teamA, totalsA, probabilityA, goalkeeperIds),
    teamB: imageTeam(t('Equipo B'), match.teamB, totalsB, 100 - probabilityA, goalkeeperIds),
  }
}
