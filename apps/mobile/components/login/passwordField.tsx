import { Feather } from '@expo/vector-icons'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, Text, TextInput, View } from 'react-native'

import { useAppTheme } from '@/hooks/use-theme'

import { fieldStyles } from './sharedStyles'

type Selection = { start: number; end: number }

type Props = {
  value: string
  onChange: (password: string) => void
  autoComplete: 'current-password' | 'new-password'
  placeholder: string
  invalid: boolean
}

export function PasswordField({ value, onChange, autoComplete, placeholder, invalid }: Props) {
  const { t } = useTranslation()
  const { colors } = useAppTheme()
  const [isVisible, setIsVisible] = useState(false)
  const selectionRef = useRef<Selection>({ start: 0, end: 0 })
  const editSelectionRef = useRef<Selection | null>(null)

  const handleChange = (text: string) => {
    if (isVisible) {
      onChange(text)
      return
    }
    const { start, end } = editSelectionRef.current ?? selectionRef.current
    editSelectionRef.current = null
    const diff = text.length - value.length
    const insertedLength = diff + (end - start)
    if (insertedLength < 0) {
      onChange(value.slice(0, Math.max(0, start + diff)) + value.slice(end))
      return
    }
    onChange(value.slice(0, start) + text.slice(start, start + insertedLength) + value.slice(end))
  }

  return (
    <View style={fieldStyles.field}>
      <Text style={[fieldStyles.label, { color: colors.text }]}>{t('Contraseña')}</Text>
      <View style={fieldStyles.passwordWrapper}>
        <TextInput
          value={isVisible ? value : '*'.repeat(value.length)}
          onChangeText={handleChange}
          onSelectionChange={(event) => {
            selectionRef.current = event.nativeEvent.selection
          }}
          onKeyPress={() => {
            editSelectionRef.current = selectionRef.current
          }}
          autoComplete={autoComplete}
          autoCorrect={false}
          autoCapitalize="none"
          spellCheck={false}
          placeholder={placeholder}
          placeholderTextColor={colors.icon}
          style={[
            fieldStyles.input,
            fieldStyles.passwordInput,
            { color: colors.text, borderColor: invalid ? colors.danger : colors.icon },
          ]}
        />
        <Pressable
          style={fieldStyles.passwordToggle}
          onPress={() => setIsVisible((visible) => !visible)}
          accessibilityRole="button"
          accessibilityLabel={isVisible ? t('Ocultar contraseña') : t('Mostrar contraseña')}
        >
          <Feather name={isVisible ? 'eye-off' : 'eye'} size={20} color={colors.icon} />
        </Pressable>
      </View>
    </View>
  )
}
