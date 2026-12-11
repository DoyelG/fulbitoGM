import type { PlayerInfo, TeamResult } from '@fulbito/types'
import {
  balanceRemainingPlayers,
  balanceTeams,
  getHotStreakIds,
  seedPriorityPlayers,
  type StreakInfo,
} from './teamUtils'

const MAX_ATTEMPTS_TO_DIFFER = 10
const JITTER_WHEN_AVOIDING_REPEAT = 4

export type GeneratedTeams = { teamA: TeamResult; teamB: TeamResult }

export type SplitMembers = { teamA: { id: string }[]; teamB: { id: string }[] }

export type GenerateTeamsOptions = {
  goalkeeperIds?: Set<string>
  streaks?: Record<string, StreakInfo>
  pinnedA?: PlayerInfo[]
  pinnedB?: PlayerInfo[]
  previous?: SplitMembers | null
  sortJitter?: number
}

function shuffle<T>(items: T[]): T[] {
  const shuffled = [...items]
  for (let index = shuffled.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]]
  }
  return shuffled
}

function memberKey(team: { id: string }[]): string {
  return team
    .map((player) => player.id)
    .sort()
    .join('|')
}

export function isSameSplit(first: SplitMembers, second: SplitMembers): boolean {
  const [firstA, firstB] = [memberKey(first.teamA), memberKey(first.teamB)]
  const [secondA, secondB] = [memberKey(second.teamA), memberKey(second.teamB)]
  return (firstA === secondA && firstB === secondB) || (firstA === secondB && firstB === secondA)
}

function toMembers(teams: GeneratedTeams): SplitMembers {
  return { teamA: teams.teamA.players, teamB: teams.teamB.players }
}

function buildTeams(
  pool: PlayerInfo[],
  playersPerTeam: number,
  options: GenerateTeamsOptions,
): { teams: GeneratedTeams; hadStreak: boolean } {
  const goalkeeperIds = options.goalkeeperIds ?? new Set<string>()
  const streaks = options.streaks ?? {}
  const pinnedA = options.pinnedA ?? []
  const pinnedB = options.pinnedB ?? []
  const shuffledPool = shuffle(pool)

  const { seedA, seedB, rest, hadStreakSeed } = seedPriorityPlayers(shuffledPool, playersPerTeam, {
    goalkeeperIds,
    streaks,
    initialSeedA: pinnedA,
    initialSeedB: pinnedB,
  })
  if (seedA.length === 0 && seedB.length === 0) {
    return { teams: balanceTeams(shuffledPool, playersPerTeam, options.sortJitter), hadStreak: false }
  }

  return {
    teams: balanceRemainingPlayers(rest, seedA, seedB, playersPerTeam, {
      hardLockedIds: new Set([...pinnedA, ...pinnedB].map((player) => player.id)),
      goalkeeperIds,
      hotStreakIds: getHotStreakIds(shuffledPool, streaks),
      sortJitter: options.sortJitter,
    }),
    hadStreak: hadStreakSeed,
  }
}

export function generateTeams(
  pool: PlayerInfo[],
  playersPerTeam: number,
  options: GenerateTeamsOptions = {},
): { teams: GeneratedTeams; hadStreak: boolean } {
  let result = buildTeams(pool, playersPerTeam, options)
  const { previous } = options
  if (!previous) return result

  for (let attempt = 1; attempt < MAX_ATTEMPTS_TO_DIFFER && isSameSplit(previous, toMembers(result.teams)); attempt++) {
    result = buildTeams(pool, playersPerTeam, { ...options, sortJitter: JITTER_WHEN_AVOIDING_REPEAT })
  }
  return result
}
