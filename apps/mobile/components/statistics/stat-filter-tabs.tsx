import type { ReactNode } from 'react'
import { Pressable, ScrollView, View } from 'react-native'

import { PrimaryGradient } from '@/components/primary-gradient'
import { ThemedText } from '@/components/themed-text'
import { ContrastColors, PrimaryColors } from '@/constants/theme'
import { useAppTheme } from '@/hooks/use-theme'
import type { SortTabKey } from '@/hooks/use-player-statistics'
import { styles } from './styles/stat-filter-tabs.styles'
import type { TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'

type Props = {
  activeTab: SortTabKey
  onChange: (tab: SortTabKey) => void
  leading?: ReactNode
}

function getTabs(t: TFunction): { key: SortTabKey; label: string }[] {
  return [
    { key: 'goals', label: t('Goles') },
    { key: 'matches', label: t('Partidos') },
    { key: 'totalPerformance', label: t('Rendimiento') },
    { key: 'winRate', label: t('% Victorias') },
    { key: 'mvps', label: t('MVP') },
  ]
}

export function StatFilterTabs({ activeTab, onChange, leading }: Props) {
  const { t } = useTranslation()
  const { colors, radii, spacing, isDark } = useAppTheme()

  return (
    <View style={styles.wrapper}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.content}>
        {leading}
        {getTabs(t).map((tab) => {
          const selected = activeTab === tab.key
          return (
            <Pressable
              key={tab.key}
              onPress={() => onChange(tab.key)}
              style={({ pressed }) => [
                styles.tab,
                {
                  borderRadius: radii.pill,
                  paddingHorizontal: spacing.lg,
                  backgroundColor: selected ? undefined : colors.chipBg,
                  borderColor: selected ? PrimaryColors.border : colors.chipBorder,
                },
                pressed && { opacity: 0.9 },
              ]}
            >
              {selected && <PrimaryGradient />}
              <ThemedText
                type="defaultSemiBold"
                style={[
                  styles.tabText,
                  { color: selected ? ContrastColors.onColor : isDark ? colors.text : colors.subtleText },
                ]}
              >
                {tab.label}
              </ThemedText>
            </Pressable>
          )
        })}
      </ScrollView>
    </View>
  )
}
