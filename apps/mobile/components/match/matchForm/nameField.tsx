import { TextInput } from 'react-native'

import { useAppTheme } from '@/hooks/use-theme'

import { FormLabel } from './formLabel'
import { fieldStyles } from './sharedStyles'
import { useTranslation } from 'react-i18next'

type Props = {
  value: string
  onChange: (v: string) => void
}

export function NameField({ value, onChange }: Props) {
  const { t } = useTranslation()
  const { colors, radii } = useAppTheme()

  return (
    <>
      <FormLabel text={t('Nombre del partido (opcional)')} style={fieldStyles.labelFirst} />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={t('Ej: Copa verano')}
        placeholderTextColor={colors.muted}
        style={[fieldStyles.textInput, { borderColor: colors.border, borderRadius: radii.sm, color: colors.text }]}
      />
    </>
  )
}
