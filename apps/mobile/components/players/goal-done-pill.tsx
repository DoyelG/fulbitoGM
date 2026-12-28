import { StyleSheet, Text, View } from 'react-native'

import { useAppTheme } from '@/hooks/use-theme'
import { ContrastColors } from '@/constants/theme'
import { useTranslation } from 'react-i18next'

const DONE_BG = 'hsl(270, 80%, 38%)'

type Props = {
  label?: string
}

export function GoalDonePill({ label }: Props) {
  const { t } = useTranslation()
  const { isDark, shadows } = useAppTheme()
  return (
    <View style={[styles.pill, { backgroundColor: DONE_BG }, isDark && shadows.pill()]}>
      <Text style={styles.text}>{label ?? t('Objetivo ✓')}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  text: {
    color: ContrastColors.onColor,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
})
