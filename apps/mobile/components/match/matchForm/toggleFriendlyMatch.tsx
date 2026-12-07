import { Pressable, Text, View } from 'react-native'

import { PrimaryGradient } from '@/components/primary-gradient'
import { ContrastColors, PrimaryColors } from '@/constants/theme'
import { useAppTheme } from '@/hooks/use-theme'

import { HIT_SLOP, styles } from './toggleFriendlyMatch.styles'
import { FormLabel } from './formLabel'

type ToggleFriendlyMatchProps = {
  isMatchFriendly: boolean
  setIsMatchFriendly: (value: boolean) => void
}

const OPTIONS = [
  { label: 'Competitivo', isFriendly: false },
  { label: 'Amistoso', isFriendly: true },
] as const

export function ToggleFriendlyMatch({ isMatchFriendly, setIsMatchFriendly }: ToggleFriendlyMatchProps) {
  const { colors, radii } = useAppTheme()

  return (
    <>
      <FormLabel text="Tipo de partido" />
      <View style={styles.row} accessibilityRole="radiogroup">
        {OPTIONS.map((option) => {
          const active = option.isFriendly === isMatchFriendly
          return (
            <Pressable
              key={option.label}
              onPress={() => setIsMatchFriendly(option.isFriendly)}
              hitSlop={HIT_SLOP}
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`Partido ${option.label.toLowerCase()}`}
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
