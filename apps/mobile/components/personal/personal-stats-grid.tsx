import type { PersonalSummary } from '@fulbito/utils'
import type { TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'
import { Text, View } from 'react-native'

import { useAppTheme } from '@/hooks/use-theme'

import { styles } from './personal-stats-grid.styles'

function getStreakLabel(t: TFunction, streak: PersonalSummary['streak']): string {
  if (!streak.kind) return '—'
  return streak.kind === 'win'
    ? t('{{streakCount}}V', { streakCount: streak.count })
    : t('{{streakCount}}D', { streakCount: streak.count })
}

export function PersonalStatsGrid({ summary }: { summary: PersonalSummary }) {
  const { t } = useTranslation()
  const { colors } = useAppTheme()
  const stats = [
    { label: t('Partidos'), value: String(summary.matches) },
    { label: t('Goles'), value: String(summary.goals) },
    { label: t('Goles por partido'), value: String(summary.goalsPerMatch) },
    { label: t('Ganados'), value: String(summary.wins) },
    { label: t('Empatados'), value: String(summary.draws) },
    { label: t('Perdidos'), value: String(summary.losses) },
    { label: t('% de victorias'), value: `${summary.winRate}%` },
    { label: t('Rendimiento medio'), value: summary.matches ? String(summary.avgPerformance) : '—' },
    { label: t('Racha actual'), value: getStreakLabel(t, summary.streak) },
  ]

  return (
    <View style={styles.grid}>
      {stats.map(({ label, value }) => (
        <View
          key={label}
          accessible
          accessibilityLabel={`${label}: ${value}`}
          style={[styles.cell, { backgroundColor: colors.surface, borderColor: colors.border }]}
        >
          <Text style={[styles.label, { color: colors.muted }]}>{label.toUpperCase()}</Text>
          <Text style={[styles.value, { color: colors.text }]}>{value}</Text>
        </View>
      ))}
    </View>
  )
}
