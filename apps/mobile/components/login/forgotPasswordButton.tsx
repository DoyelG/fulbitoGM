import { useTranslation } from 'react-i18next'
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
  const { t } = useTranslation()
  const { colors } = useAppTheme()
  const isCoolingDown = cooldown > 0
  const isDisabled = disabled || isSending || isCoolingDown

  const label = isSending
    ? t('Enviando…')
    : isCoolingDown
      ? t('Reenviar en {{seconds}}s', { seconds: cooldown })
      : t('¿Olvidaste tu contraseña?')

  return (
    <Pressable
      style={({ pressed }) => [
        forgotPasswordStyles.linkBtn,
        pressed && [forgotPasswordStyles.linkBtnPressed, { backgroundColor: colors.primarySoft }],
        (disabled || isCoolingDown) && forgotPasswordStyles.linkBtnDisabled,
      ]}
      onPress={onPress}
      accessibilityRole="link"
      accessibilityLabel={t('Recuperar contraseña')}
      accessibilityHint={t('Te enviamos un mail para restablecerla')}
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
