import Feather from '@expo/vector-icons/Feather'
import { Text, View } from 'react-native'

import { useAppTheme } from '@/hooks/use-theme'

import { styles } from './auth-action.styles'

export default function AuthError({ message }: { message: string }) {
  const { colors } = useAppTheme()

  return (
    <View
      style={[styles.errorBox, { backgroundColor: colors.dangerBg, borderColor: colors.dangerIcon }]}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
    >
      <Feather name="alert-circle" size={18} color={colors.dangerIcon} accessible={false} />
      <Text style={[styles.errorText, { color: colors.danger }]}>{message}</Text>
    </View>
  )
}
