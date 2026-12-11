import { Feather } from '@expo/vector-icons'
import { Text, View } from 'react-native'

import { useAppTheme } from '@/hooks/use-theme'

import { feedbackStyles } from './sharedStyles'

export function LoginError({ message }: { message: string }) {
  const { colors } = useAppTheme()

  return (
    <View
      style={[feedbackStyles.errorBox, { backgroundColor: colors.dangerBg, borderColor: colors.dangerIcon }]}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
    >
      <Feather name="alert-circle" size={18} color={colors.dangerIcon} />
      <Text style={[feedbackStyles.errorText, { color: colors.danger }]}>{message}</Text>
    </View>
  )
}
