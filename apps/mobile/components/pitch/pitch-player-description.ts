import type { TFunction } from 'i18next'

export type PitchPlayerDescription = {
  name: string
  position?: string
  teamLabel: string
  isMvp: boolean
  goals: number
}

export function describePitchPlayer(t: TFunction, data: PitchPlayerDescription): string {
  const goals = data.goals > 0 ? t('{{count}} gol', { count: data.goals }) : undefined
  return [data.name, data.position, data.teamLabel, goals, data.isMvp ? t('MVP del partido') : undefined]
    .filter(Boolean)
    .join(', ')
}
