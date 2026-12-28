import { checkResetCode, confirmNewPassword } from '@fulbito/firebase'
import { MIN_PASSWORD_LENGTH } from '@fulbito/utils'
import { useRouter } from 'expo-router'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ActivityIndicator, Text, View } from 'react-native'

import { useAuthErrorMessage } from '@/hooks/use-auth-error-message'
import { useAppTheme } from '@/hooks/use-theme'

import { styles } from './auth-action.styles'
import AuthButton from './auth-button'
import AuthCard from './auth-card'
import AuthError from './auth-error'
import AuthPasswordField from './auth-password-field'
import InvalidLinkNotice from './invalid-link-notice'

type Phase =
  | { kind: 'checking' }
  | { kind: 'invalid'; message: string }
  | { kind: 'ready'; email: string }
  | { kind: 'done' }

export default function ResetPasswordAction({ oobCode }: { oobCode: string }) {
  const { t } = useTranslation()
  const authErrorMessage = useAuthErrorMessage()
  const { colors } = useAppTheme()
  const router = useRouter()
  const [phase, setPhase] = useState<Phase>({ kind: 'checking' })
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    checkResetCode(oobCode)
      .then((email) => !cancelled && setPhase({ kind: 'ready', email }))
      .catch((checkError) => !cancelled && setPhase({ kind: 'invalid', message: authErrorMessage(checkError) }))
    return () => {
      cancelled = true
    }
  }, [oobCode, authErrorMessage])

  const passwordsMismatch = confirmation.length > 0 && password !== confirmation
  const canSave = password.length >= MIN_PASSWORD_LENGTH && password === confirmation && !saving

  const onSave = async () => {
    if (!canSave) return
    setError(null)
    setSaving(true)
    try {
      await confirmNewPassword(oobCode, password)
      setPhase({ kind: 'done' })
    } catch (saveError) {
      setError(authErrorMessage(saveError))
    } finally {
      setSaving(false)
    }
  }

  if (phase.kind === 'checking') {
    return (
      <AuthCard eyebrow={t('Seguridad')} title={t('Restablecé tu contraseña')}>
        <View style={styles.loadingRow} accessibilityLiveRegion="polite">
          <ActivityIndicator color={colors.primaryText} />
          <Text style={[styles.text, { color: colors.text }]}>{t('Verificando el enlace…')}</Text>
        </View>
      </AuthCard>
    )
  }

  if (phase.kind === 'invalid') return <InvalidLinkNotice message={phase.message} />

  if (phase.kind === 'done') {
    return (
      <AuthCard eyebrow={t('Seguridad')} title={t('¡Contraseña actualizada!')} showHomeButton={false}>
        <Text style={[styles.text, { color: colors.text }]} accessibilityLiveRegion="polite">
          {t('Ya podés iniciar sesión con tu nueva contraseña.')}
        </Text>
        <AuthButton label={t('Iniciar sesión')} onPress={() => router.replace('/login')} />
      </AuthCard>
    )
  }

  return (
    <AuthCard eyebrow={t('Seguridad')} title={t('Restablecé tu contraseña')}>
      <Text style={[styles.text, { color: colors.text }]}>
        {t('Elegí una contraseña nueva para')} <Text style={styles.strong}>{phase.email}</Text>
      </Text>
      <AuthPasswordField
        label={t('Nueva contraseña')}
        value={password}
        onChangeText={setPassword}
        hint={t('Mínimo {{MIN_PASSWORD_LENGTH}} caracteres.', { MIN_PASSWORD_LENGTH })}
      />
      <AuthPasswordField
        label={t('Repetí la contraseña')}
        value={confirmation}
        onChangeText={setConfirmation}
        invalid={passwordsMismatch}
        hint={passwordsMismatch ? t('Las contraseñas no coinciden.') : undefined}
      />
      {error ? <AuthError message={error} /> : null}
      <AuthButton label={t('Guardar contraseña')} loading={saving} disabled={!canSave} onPress={() => void onSave()} />
    </AuthCard>
  )
}
