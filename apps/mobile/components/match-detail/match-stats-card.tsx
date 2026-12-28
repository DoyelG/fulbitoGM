import { SKILL_KEYS, type SkillKey, type TeamSkillAverages } from '@fulbito/utils'
import { Text, View } from 'react-native'

import { useAppTheme } from '@/hooks/use-theme'

import { styles } from './match-stats-card.styles'
import type { TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'

type TeamStats = { skills: TeamSkillAverages; winProbability: number }

type Props = { teamA: TeamStats; teamB: TeamStats }

type StatRow = { key: string; label: string; a: number | null; b: number | null; isPercent?: boolean }

function getSkillLabels(t: TFunction): Record<SkillKey, string> {
  return { physical: t('Físico'), technical: t('Técnico'), tactical: t('Táctico'), psychological: t('Mental') }
}

function format(value: number | null, isPercent = false): string {
  if (value === null) return '—'
  return isPercent ? String(value) : value.toFixed(1)
}

function shareOfA(a: number | null, b: number | null): number | null {
  if (a === null || b === null || a + b === 0) return null
  return (a / (a + b)) * 100
}

function spoken(value: number | null, isPercent = false): string {
  return `${format(value, isPercent)}${isPercent && value !== null ? '%' : ''}`
}

function ComparisonRow({ label, a, b, isPercent, showTeams }: StatRow & { showTeams: boolean }) {
  const { t } = useTranslation()
  const { colors } = useAppTheme()
  const share = shareOfA(a, b)
  const valueStyle = [styles.value, { color: colors.text }]
  return (
    <View
      accessible
      accessibilityLabel={t('{{label}}: {{teamA}} {{teamAValue}}, {{teamB}} {{teamBValue}}', {
        label,
        teamA: t('Equipo A'),
        teamAValue: spoken(a, isPercent),
        teamB: t('Equipo B'),
        teamBValue: spoken(b, isPercent),
      })}
    >
      {showTeams && (
        <View style={styles.teamsRow}>
          <Text style={[styles.team, { color: colors.primaryText }]}>{t('Equipo A')}</Text>
          <Text style={[styles.team, { color: colors.secondaryText }]}>{t('Equipo B')}</Text>
        </View>
      )}
      <Text style={[styles.label, { color: colors.text }]} numberOfLines={1}>
        {label}
      </Text>
      <View style={styles.barRow}>
        <Text style={valueStyle}>{format(a, isPercent)}</Text>
        <View style={[styles.track, { backgroundColor: share === null ? colors.chipBorder : colors.secondarySoft }]}>
          {share !== null && <View style={[styles.fill, { width: `${share}%`, backgroundColor: colors.primary }]} />}
        </View>
        <Text style={valueStyle}>{format(b, isPercent)}</Text>
      </View>
    </View>
  )
}

export function MatchStatsCard({ teamA, teamB }: Props) {
  const { t } = useTranslation()
  const skillLabels = getSkillLabels(t)
  const { colors } = useAppTheme()
  const rows: StatRow[] = [
    { key: 'win', label: t('Prob. de victoria'), a: teamA.winProbability, b: teamB.winProbability, isPercent: true },
    ...SKILL_KEYS.map((key) => ({ key, label: skillLabels[key], a: teamA.skills[key], b: teamB.skills[key] })),
  ]
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      {rows.map((row, index) => (
        <ComparisonRow {...row} key={row.key} showTeams={index === 0} />
      ))}
    </View>
  )
}
