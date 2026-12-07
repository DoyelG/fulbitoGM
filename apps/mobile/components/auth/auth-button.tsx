import { ActivityIndicator, Pressable, Text } from 'react-native'

import { ContrastColors } from '@/constants/theme'
import { useAppTheme } from '@/hooks/use-theme'

import { styles } from './auth-button.styles'

type Props = {
  label: string
  onPress: () => void
  variant?: 'primary' | 'secondary'
  disabled?: boolean
  loading?: boolean
}

export default function AuthButton({ label, onPress, variant = 'primary', disabled = false, loading = false }: Props) {
  const { colors } = useAppTheme()
  const isDisabled = disabled || loading
  const isPrimary = variant === 'primary'

  return (
    <Pressable
      style={({ pressed }) => [
        styles.button,
        isPrimary
          ? styles.primary
          : [styles.secondary, { backgroundColor: colors.surface, borderColor: colors.primaryRing }],
        pressed && styles.pressed,
        isDisabled && styles.disabled,
      ]}
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
    >
      {loading ? (
        <ActivityIndicator color={isPrimary ? ContrastColors.onColor : colors.primaryText} />
      ) : (
        <Text style={[styles.label, isPrimary ? styles.primaryLabel : { color: colors.primaryText }]}>{label}</Text>
      )}
    </Pressable>
  )
}
