import { Pressable, Text } from 'react-native'

import { useAppTheme } from '@/hooks/use-theme'

import { forgotPasswordStyles } from './sharedStyles'

type Props = {
  onPress: () => void
  disabled: boolean
  isSending: boolean
  cooldown: number
}

export function ForgotPasswordButton({ onPress, disabled, isSending, cooldown }: Props) {
  const { colors } = useAppTheme()
  const isCoolingDown = cooldown > 0
  const isDisabled = disabled || isSending || isCoolingDown

  const label = isSending ? 'Enviando…' : isCoolingDown ? `Reenviar en ${cooldown}s` : '¿Olvidaste tu contraseña?'

  return (
    <Pressable
      style={({ pressed }) => [
        forgotPasswordStyles.linkBtn,
        pressed && [forgotPasswordStyles.linkBtnPressed, { backgroundColor: colors.primarySoft }],
        (disabled || isCoolingDown) && forgotPasswordStyles.linkBtnDisabled,
      ]}
      onPress={onPress}
      accessibilityRole="link"
      accessibilityLabel="Recuperar contraseña"
      accessibilityHint="Te enviamos un mail para restablecerla"
      disabled={isDisabled}
      accessibilityState={{ disabled: isDisabled, busy: isSending }}
    >
      <Text
        style={[
          forgotPasswordStyles.linkText,
          isCoolingDown
            ? [forgotPasswordStyles.linkTextDisabled, { color: colors.icon }]
            : { color: colors.primaryText },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  )
}
