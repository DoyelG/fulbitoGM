import { MATCH_TYPES, type MatchType } from '@fulbito/types'
import { useState } from 'react'
import { Pressable, View } from 'react-native'

import { BottomSheet } from '@/components/match/matchForm/bottomSheet'
import { ThemedText } from '@/components/themed-text'
import { ContrastColors, PrimaryColors } from '@/constants/theme'
import { useAppTheme } from '@/hooks/use-theme'
import { StatFilterRow } from './stat-filter-row'
import { styles } from './styles/stat-filters.styles'
import { useTranslation } from 'react-i18next'

type Props = {
  value: MatchType[]
  onChange: (types: MatchType[]) => void
  divider?: boolean
}

export function StatMatchTypeFilter({ value, onChange, divider }: Props) {
  const { t } = useTranslation()
  const { colors, radii } = useAppTheme()
  const summary =
    value.length === 0
      ? t('Todos')
      : value.length <= 2
        ? value.join(', ')
        : t('{{modeCount}} modos', { modeCount: value.length })
  const [open, setOpen] = useState(false)

  const toggleMatchType = (type: MatchType) => {
    const next = value.includes(type) ? value.filter((item) => item !== type) : [...value, type]
    onChange(next.length === MATCH_TYPES.length ? [] : next)
  }

  return (
    <>
      <StatFilterRow
        label={t('Modo de partido')}
        value={summary}
        onPress={() => setOpen(true)}
        divider={divider}
        active={value.length > 0}
      />

      <BottomSheet visible={open} title={t('Modo de partido')} onConfirm={() => setOpen(false)}>
        <View style={styles.chips}>
          {[null, ...MATCH_TYPES].map((type) => {
            const selected = type === null ? value.length === 0 : value.includes(type)
            const label = type ?? t('Todos')
            return (
              <Pressable
                key={label}
                onPress={() => (type === null ? onChange([]) : toggleMatchType(type))}
                accessibilityRole="button"
                accessibilityLabel={t('Modo {{matchType}}', { matchType: label })}
                accessibilityState={{ selected }}
                style={[
                  styles.chip,
                  {
                    backgroundColor: selected ? colors.primary : 'transparent',
                    borderColor: selected ? PrimaryColors.border : colors.border,
                    borderRadius: radii.sm,
                  },
                ]}
              >
                <ThemedText style={[styles.chipText, { color: selected ? ContrastColors.onColor : colors.muted }]}>
                  {label}
                </ThemedText>
              </Pressable>
            )
          })}
        </View>
      </BottomSheet>
    </>
  )
}
