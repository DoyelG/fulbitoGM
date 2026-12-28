import type { TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'
import { StyleSheet, View } from 'react-native'

import { ThemedText } from '@/components/themed-text'
import type { RecentMatchEntry } from '@/hooks/use-player-detail'
import { useDateLocale } from '@/hooks/use-date-locale'
import { useAppTheme } from '@/hooks/use-theme'
import { Fonts, Radii, Spacing } from '@/constants/theme'

type Props = {
  match: RecentMatchEntry
  showBorder?: boolean
}

function resultLabel(t: TFunction, result: 'W' | 'L' | 'D'): string {
  if (result === 'W') return t('V')
  if (result === 'L') return t('D')
  return t('E')
}

function formatDate(dateStr: string, dateLocale: string): string {
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString(dateLocale, { day: '2-digit', month: 'short' }).toUpperCase()
  } catch {
    return dateStr.slice(0, 10)
  }
}

export function RecentMatchRow({ match, showBorder = true }: Props) {
  const { t } = useTranslation()
  const dateLocale = useDateLocale()
  const { colors } = useAppTheme()
  const resultColors = {
    W: { background: colors.primarySoftStrong, text: colors.primaryText },
    L: { background: colors.secondarySoft, text: colors.secondaryText },
    D: { background: colors.chipBg, text: colors.muted },
  }[match.result]
  const label = resultLabel(t, match.result)

  return (
    <View style={[styles.row, showBorder && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
      <View style={[styles.badge, { backgroundColor: resultColors.background }]}>
        <ThemedText style={[styles.badgeText, { color: resultColors.text }]}>{label}</ThemedText>
      </View>

      <View style={styles.meta}>
        <ThemedText style={[styles.date, { color: colors.text }]}>{formatDate(match.date, dateLocale)}</ThemedText>
        <ThemedText style={[styles.type, { color: colors.muted }]}>
          {match.type} · {t('Equipo {{team}}', { team: match.team })}
        </ThemedText>
      </View>

      <ThemedText style={[styles.score, { color: colors.muted }]}>{match.score}</ThemedText>

      <View style={styles.stats}>
        <ThemedText style={[styles.statValue, { color: colors.text }]}>{match.goals}G</ThemedText>
        <ThemedText style={[styles.statValue, { color: colors.muted }]}>{match.performance.toFixed(0)}R</ThemedText>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm + 2,
    paddingHorizontal: Spacing.md,
  },
  badge: {
    width: 28,
    height: 28,
    borderRadius: Radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: 12,
    fontFamily: Fonts.black,
  },
  meta: {
    flex: 1,
    minWidth: 0,
  },
  date: {
    fontSize: 13,
    fontFamily: Fonts.semiBold,
  },
  type: {
    fontSize: 10,
    fontFamily: Fonts.medium,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
    marginTop: 1,
  },
  score: {
    fontSize: 13,
    fontFamily: Fonts.bold,
    minWidth: 48,
    textAlign: 'center',
  },
  stats: {
    alignItems: 'flex-end',
    gap: 2,
  },
  statValue: {
    fontSize: 12,
    fontFamily: Fonts.semiBold,
  },
})
