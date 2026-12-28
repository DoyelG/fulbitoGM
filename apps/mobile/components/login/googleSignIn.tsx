import { useTranslation } from 'react-i18next'
import { Pressable, Text, View } from 'react-native'

import GoogleLogo from '@/components/ui/google-logo'
import { useAppTheme } from '@/hooks/use-theme'

import { googleStyles } from './sharedStyles'

type Props = {
  onPress: () => void
  disabled: boolean
}

export function GoogleSignIn({ onPress, disabled }: Props) {
  const { t } = useTranslation()
  const { colors } = useAppTheme()

  return (
    <>
      <View style={googleStyles.dividerRow}>
        <View style={[googleStyles.dividerLine, { backgroundColor: colors.primaryRing }]} />
        <Text style={[googleStyles.divider, { color: colors.icon }]}>{t('o')}</Text>
        <View style={[googleStyles.dividerLine, { backgroundColor: colors.primaryRing }]} />
      </View>

      <Pressable
        style={({ pressed }) => [
          googleStyles.googleBtn,
          { backgroundColor: colors.surface, borderColor: colors.primaryRing },
          pressed && [
            googleStyles.googleBtnPressed,
            { backgroundColor: colors.primarySoft, borderColor: colors.primary },
          ],
          disabled && googleStyles.googleBtnDisabled,
        ]}
        onPress={onPress}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={t('Continuar con Google')}
        accessibilityState={{ disabled }}
      >
        <GoogleLogo />
        <Text style={[googleStyles.googleText, { color: colors.textSecondary }]}>{t('Continuar con Google')}</Text>
      </Pressable>
    </>
  )
}
