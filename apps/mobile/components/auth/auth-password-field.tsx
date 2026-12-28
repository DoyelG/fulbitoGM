import Feather from '@expo/vector-icons/Feather'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, Text, TextInput, View } from 'react-native'

import { useAppTheme } from '@/hooks/use-theme'

import { styles } from './auth-action.styles'

type Props = {
  label: string
  value: string
  onChangeText: (text: string) => void
  hint?: string
  invalid?: boolean
}

export default function AuthPasswordField({ label, value, onChangeText, hint, invalid = false }: Props) {
  const { t } = useTranslation()
  const { colors } = useAppTheme()
  const [isVisible, setIsVisible] = useState(false)

  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <View style={styles.inputWrapper}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={!isVisible}
          autoComplete="new-password"
          textContentType="newPassword"
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
          accessibilityLabel={label}
          style={[styles.input, { color: colors.text, borderColor: invalid ? colors.danger : colors.icon }]}
        />
        <Pressable
          style={styles.toggle}
          onPress={() => setIsVisible((visible) => !visible)}
          accessibilityRole="button"
          accessibilityLabel={isVisible ? t('Ocultar contraseña') : t('Mostrar contraseña')}
        >
          <Feather name={isVisible ? 'eye-off' : 'eye'} size={20} color={colors.icon} />
        </Pressable>
      </View>
      {hint ? (
        <Text style={[styles.hint, { color: invalid ? colors.danger : colors.muted }]} accessibilityLiveRegion="polite">
          {hint}
        </Text>
      ) : null}
    </View>
  )
}
