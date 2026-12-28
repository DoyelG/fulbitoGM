import { useState } from 'react'
import { ScrollView, Text, TextInput, View } from 'react-native'

import { BottomSheet } from '@/components/match/matchForm/bottomSheet'
import { ProfileButton } from '@/components/profile/profile-button'
import { formStyles } from '@/components/profile/profile-form.styles'
import { useAppTheme } from '@/hooks/use-theme'

import { sheetFormStyles } from './sheet-form.styles'
import { useTranslation } from 'react-i18next'

const NAME_MAX_LENGTH = 50

type Props = {
  onSubmit: (playerName: string) => Promise<void>
  onClose: () => void
}

export function PersonalTournamentSheet({ onSubmit, onClose }: Props) {
  const { t } = useTranslation()
  const { colors } = useAppTheme()
  const [name, setName] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const trimmedName = name.trim()

  const handleSubmit = async () => {
    setIsSubmitting(true)
    setError(null)
    try {
      await onSubmit(trimmedName)
    } catch {
      setError(t('No se pudo crear tu historia personal. Intentá de nuevo.'))
      setIsSubmitting(false)
    }
  }

  return (
    <BottomSheet visible title={t('Crear mi historia personal')} closeLabel={t('Cerrar')} onConfirm={onClose}>
      <ScrollView
        style={sheetFormStyles.scroll}
        contentContainerStyle={sheetFormStyles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[sheetFormStyles.text, { color: colors.text }]}>
          {t(
            'Es un torneo solo para vos: cargás tus propios partidos, goles y clips, y seguís tu objetivo de Mundial. Podés tener una sola.',
          )}
        </Text>
        <View>
          <Text style={[formStyles.label, { color: colors.muted }]}>{t('Tu nombre de jugador')}</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            maxLength={NAME_MAX_LENGTH}
            accessibilityLabel={t('Tu nombre de jugador')}
            placeholderTextColor={colors.muted}
            style={[
              formStyles.input,
              { backgroundColor: colors.chipBg, borderColor: colors.border, color: colors.text },
            ]}
          />
        </View>
        {error && (
          <Text style={[formStyles.error, { color: colors.danger }]} accessibilityLiveRegion="polite">
            {error}
          </Text>
        )}
        <View style={sheetFormStyles.actions}>
          <ProfileButton label={t('Cancelar')} variant="secondary" onPress={onClose} disabled={isSubmitting} />
          <ProfileButton
            label={isSubmitting ? t('Creando...') : t('Crear mi historia')}
            onPress={() => void handleSubmit()}
            disabled={!trimmedName || isSubmitting}
          />
        </View>
      </ScrollView>
    </BottomSheet>
  )
}
