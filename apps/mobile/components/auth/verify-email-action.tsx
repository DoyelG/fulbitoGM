import { confirmEmail } from '@fulbito/firebase'
import { useRouter } from 'expo-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Text } from 'react-native'

import { useFirebaseAuth } from '@/contexts/FirebaseAuthContext'
import { useAuthErrorMessage } from '@/hooks/use-auth-error-message'
import { useAppTheme } from '@/hooks/use-theme'

import { styles } from './auth-action.styles'
import AuthButton from './auth-button'
import AuthCard from './auth-card'
import AuthError from './auth-error'

type Status = 'idle' | 'loading' | 'done' | 'error'

export default function VerifyEmailAction({ oobCode }: { oobCode: string }) {
  const { t } = useTranslation()
  const authErrorMessage = useAuthErrorMessage()
  const { colors } = useAppTheme()
  const router = useRouter()
  const { user, refreshUser } = useFirebaseAuth()
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState<string | null>(null)

  const onConfirm = async () => {
    setStatus('loading')
    setError(null)
    try {
      await confirmEmail(oobCode)
      if (user) await refreshUser().catch(() => undefined)
      setStatus('done')
    } catch (confirmError) {
      setError(authErrorMessage(confirmError))
      setStatus('error')
    }
  }

  if (status === 'done') {
    return (
      <AuthCard eyebrow={t('Verificación')} title={t('¡Email confirmado!')} showHomeButton={false}>
        <Text style={[styles.text, { color: colors.text }]} accessibilityLiveRegion="polite">
          {t('Tu cuenta ya está activa. Ya podés usar FulbitoApp.')}
        </Text>
        <AuthButton
          label={user ? t('Ir a la app') : t('Iniciar sesión')}
          onPress={() => router.replace(user ? '/(tabs)/home' : '/login')}
        />
      </AuthCard>
    )
  }

  return (
    <AuthCard eyebrow={t('Verificación')} title={t('Confirmá tu email')}>
      <Text style={[styles.text, { color: colors.text }]}>
        {t('Un último paso: tocá el botón para terminar de activar tu cuenta.')}
      </Text>
      {error ? <AuthError message={error} /> : null}
      <AuthButton label={t('Confirmar email')} loading={status === 'loading'} onPress={() => void onConfirm()} />
    </AuthCard>
  )
}
