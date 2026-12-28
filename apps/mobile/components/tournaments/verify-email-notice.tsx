import Feather from '@expo/vector-icons/Feather'
import { resendVerificationEmail } from '@fulbito/firebase'
import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Text, View } from 'react-native'

import { ProfileButton } from '@/components/profile/profile-button'
import { useFirebaseAuth } from '@/contexts/FirebaseAuthContext'
import { useAuthErrorMessage } from '@/hooks/use-auth-error-message'
import { useAppTheme } from '@/hooks/use-theme'

import { styles } from './notice.styles'

type Status = { tone: 'info' | 'error'; text: string }

export function VerifyEmailNotice({ email }: { email: string }) {
  const { t } = useTranslation()
  const authErrorMessage = useAuthErrorMessage()
  const { colors } = useAppTheme()
  const { refreshUser } = useFirebaseAuth()
  const [isBusy, setIsBusy] = useState(false)
  const [status, setStatus] = useState<Status | null>(null)

  const run = async (action: () => Promise<Status | null>) => {
    setIsBusy(true)
    setStatus(null)
    try {
      setStatus(await action())
    } catch (error) {
      setStatus({ tone: 'error', text: authErrorMessage(error) })
    } finally {
      setIsBusy(false)
    }
  }

  const resend = () =>
    run(async () => {
      await resendVerificationEmail()
      return { tone: 'info', text: t('Te mandamos un email a {{email}}.', { email }) }
    })

  const checkVerified = () =>
    run(async () => {
      await refreshUser()
      return { tone: 'info', text: t('Todavía no está verificado. Abrí el link del email y probá de nuevo.') }
    })

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.warning }]}>
      <View style={styles.titleRow}>
        <Feather name="mail" size={18} color={colors.warning} accessible={false} />
        <Text style={[styles.cardTitle, { color: colors.text }]} accessibilityRole="header">
          {t('Verificá tu email para ver tus torneos')}
        </Text>
      </View>
      <Text style={[styles.text, { color: colors.muted }]}>
        <Trans
          i18nKey="Te mandamos un link a <link>{{email}}</link>. Para crear torneos y ver tus torneos e invitaciones necesitás tener el email verificado."
          values={{ email }}
          components={{ link: <Text style={[styles.strong, { color: colors.text }]} /> }}
        />
      </Text>
      <View style={[styles.actions, styles.actionsCentered]}>
        <ProfileButton
          label={t('Reenviar email')}
          variant="secondary"
          onPress={() => void resend()}
          disabled={isBusy}
        />
        <ProfileButton label={t('Ya lo verifiqué')} onPress={() => void checkVerified()} disabled={isBusy} />
      </View>
      {status && (
        <Text
          style={[styles.status, { color: status.tone === 'error' ? colors.danger : colors.text }]}
          accessibilityLiveRegion="polite"
        >
          {status.text}
        </Text>
      )}
    </View>
  )
}
