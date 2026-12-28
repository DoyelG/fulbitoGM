import { TournamentMemberError } from '@fulbito/firebase'
import type { InvitationRole, TournamentMember } from '@fulbito/types'
import { useState } from 'react'
import { ScrollView, Text, View } from 'react-native'

import { BottomSheet } from '@/components/match/matchForm/bottomSheet'
import { ProfileButton } from '@/components/profile/profile-button'
import { formStyles } from '@/components/profile/profile-form.styles'
import { useAppTheme } from '@/hooks/use-theme'

import { OptionList } from './option-list'
import { getRoleOptions } from './role-options'
import { sheetFormStyles } from './sheet-form.styles'
import { Trans, useTranslation } from 'react-i18next'

type Props = {
  member: TournamentMember
  onSubmit: (role: InvitationRole) => Promise<void>
  onClose: () => void
}

export function ChangeRoleSheet({ member, onSubmit, onClose }: Props) {
  const { t } = useTranslation()
  const { colors } = useAppTheme()
  const [role, setRole] = useState<InvitationRole>(member.role === 'ADMIN' ? 'ADMIN' : 'MEMBER')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async () => {
    setIsSubmitting(true)
    setError(null)
    try {
      await onSubmit(role)
    } catch (submitError) {
      setError(
        submitError instanceof TournamentMemberError
          ? t(submitError.message)
          : t('No se pudo cambiar el rol. Intentá de nuevo.'),
      )
      setIsSubmitting(false)
    }
  }

  return (
    <BottomSheet visible title={t('Cambiar rol')} closeLabel={t('Cerrar')} onConfirm={onClose}>
      <ScrollView style={sheetFormStyles.scroll} contentContainerStyle={sheetFormStyles.content}>
        <Text style={[sheetFormStyles.text, { color: colors.text }]}>
          <Trans
            i18nKey="Elegí el rol de <strong>{{email}}</strong> en este torneo."
            values={{ email: member.email }}
            components={{ strong: <Text style={sheetFormStyles.strong} /> }}
          />
        </Text>
        <OptionList options={getRoleOptions(t)} value={role} onChange={setRole} label={t('Rol')} />
        {error && (
          <Text style={[formStyles.error, { color: colors.danger }]} accessibilityLiveRegion="polite">
            {error}
          </Text>
        )}
        <View style={sheetFormStyles.actions}>
          <ProfileButton label={t('Cancelar')} variant="secondary" onPress={onClose} disabled={isSubmitting} />
          <ProfileButton
            label={isSubmitting ? t('Guardando...') : t('Guardar')}
            onPress={() => void handleSubmit()}
            disabled={isSubmitting || role === member.role}
          />
        </View>
      </ScrollView>
    </BottomSheet>
  )
}
