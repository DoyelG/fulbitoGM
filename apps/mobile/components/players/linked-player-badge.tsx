import Feather from '@expo/vector-icons/Feather'
import { Text, View, type StyleProp, type ViewStyle } from 'react-native'

import { useAppTheme } from '@/hooks/use-theme'

import { styles } from './linked-player-badge.styles'

export type LinkedPlayerBadgeProps = ({ kind: 'own' } | { kind: 'account'; caption: string; email: string }) & {
  style?: StyleProp<ViewStyle>
}

export function LinkedPlayerBadge(props: LinkedPlayerBadgeProps) {
  const { colors } = useAppTheme()

  if (props.kind === 'own') {
    return (
      <View
        style={[styles.badge, { backgroundColor: colors.primarySoft }, props.style]}
        accessible
        accessibilityRole="text"
        accessibilityLabel="Este es tu jugador"
      >
        <Feather name="link" size={14} color={colors.primaryText} />
        <Text style={[styles.text, { color: colors.primaryText }]} numberOfLines={1}>
          Tu jugador
        </Text>
      </View>
    )
  }

  return (
    <View
      style={[styles.account, { backgroundColor: colors.surface, borderColor: colors.border }, props.style]}
      accessible
      accessibilityRole="text"
      accessibilityLabel={`${props.caption}: ${props.email}`}
    >
      <View style={[styles.accountIcon, { backgroundColor: colors.primarySoft }]}>
        <Feather name="link" size={16} color={colors.primaryText} />
      </View>
      <View style={styles.accountText}>
        <Text style={[styles.caption, { color: colors.muted }]}>{props.caption}</Text>
        <Text style={[styles.email, { color: colors.text }]}>{props.email}</Text>
      </View>
    </View>
  )
}
