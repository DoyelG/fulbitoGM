import { Pressable, Text, View } from 'react-native'

import { PrimaryGradient } from '@/components/primary-gradient'
import { ContrastColors, PrimaryColors } from '@/constants/theme'
import { useAppTheme } from '@/hooks/use-theme'

import { HIT_SLOP, styles } from './toggleFriendlyMatch.styles'
import { FormLabel } from './formLabel'
import { useTranslation } from 'react-i18next'

type ToggleFriendlyMatchProps = {
  isMatchFriendly: boolean
  setIsMatchFriendly: (value: boolean) => void
}

export function ToggleFriendlyMatch({ isMatchFriendly, setIsMatchFriendly }: ToggleFriendlyMatchProps) {
  const { t } = useTranslation()
  const options = [
    { id: 'competitive', label: t('Competitivo'), accessibilityLabel: t('Partido competitivo'), isFriendly: false },
    { id: 'friendly', label: t('Amistoso'), accessibilityLabel: t('Partido amistoso'), isFriendly: true },
  ]
  const { colors, radii } = useAppTheme()

  return (
    <>
      <FormLabel text={t('Tipo de partido')} />
      <View style={styles.row} accessibilityRole="radiogroup">
        {options.map((option) => {
          const active = option.isFriendly === isMatchFriendly
          return (
            <Pressable
              key={option.id}
              onPress={() => setIsMatchFriendly(option.isFriendly)}
              hitSlop={HIT_SLOP}
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
              accessibilityLabel={option.accessibilityLabel}
              style={[
                styles.chip,
                { borderColor: active ? PrimaryColors.border : colors.border, borderRadius: radii.sm },
              ]}
            >
              {active && <PrimaryGradient />}
              <Text style={[styles.chipText, { color: active ? ContrastColors.onColor : colors.muted }]}>
                {option.label}
              </Text>
            </Pressable>
          )
        })}
      </View>
    </>
  )
}
