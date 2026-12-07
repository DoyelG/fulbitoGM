import { confirmEmail } from '@fulbito/firebase'
import { authErrorMessage } from '@fulbito/utils'
import { useRouter } from 'expo-router'
import { useState } from 'react'
import { Text } from 'react-native'

import { useFirebaseAuth } from '@/contexts/FirebaseAuthContext'
import { useAppTheme } from '@/hooks/use-theme'

import { styles } from './auth-action.styles'
import AuthButton from './auth-button'
import AuthCard from './auth-card'
import AuthError from './auth-error'

type Status = 'idle' | 'loading' | 'done' | 'error'

export default function VerifyEmailAction({ oobCode }: { oobCode: string }) {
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
      <AuthCard eyebrow="Verificación" title="¡Email confirmado!" showHomeButton={false}>
        <Text style={[styles.text, { color: colors.text }]} accessibilityLiveRegion="polite">
          Tu cuenta ya está activa. Ya podés usar FulbitoApp.
        </Text>
        <AuthButton
          label={user ? 'Ir a la app' : 'Iniciar sesión'}
          onPress={() => router.replace(user ? '/(tabs)/home' : '/login')}
        />
      </AuthCard>
    )
  }

  return (
    <AuthCard eyebrow="Verificación" title="Confirmá tu email">
      <Text style={[styles.text, { color: colors.text }]}>
        Un último paso: tocá el botón para terminar de activar tu cuenta.
      </Text>
      {error ? <AuthError message={error} /> : null}
      <AuthButton label="Confirmar email" loading={status === 'loading'} onPress={() => void onConfirm()} />
    </AuthCard>
  )
}
