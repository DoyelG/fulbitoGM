import type { SkillMode } from '@fulbito/types'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { SortChip } from '@/components/players/sort-chip'
import { ThemedText } from '@/components/themed-text'
import { useAppTheme } from '@/hooks/use-theme'
import { useTranslation } from 'react-i18next'

type Props = {
  mode: SkillMode
  dir: 'asc' | 'desc'
  onSelect: (mode: SkillMode) => void
  playersCount: number
  action?: ReactNode
}

export function SkillFilterRow({ mode, dir, onSelect, playersCount, action }: Props) {
  const { t } = useTranslation()
  const { colors } = useAppTheme()

  return (
    <View style={styles.container}>
      <ThemedText style={[styles.count, { color: colors.muted }]}>
        {t('{{count}} jugador', { count: playersCount })}
      </ThemedText>
      <View style={styles.sortChipRow}>
        {action}
        <SortChip
          label="🧤"
          accessibilityLabel={t('Ordenar por nivel de arquero')}
          active={mode === 'goalkeeper'}
          dir={dir}
          activeColor={colors.goalkeeper}
          onPress={() => onSelect('goalkeeper')}
        />
        <SortChip
          label="⚽️"
          accessibilityLabel={t('Ordenar por nivel de jugador')}
          active={mode === 'player'}
          dir={dir}
          onPress={() => onSelect('player')}
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  count: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  sortChipRow: {
    flexDirection: 'row',
    gap: 8,
  },
})
