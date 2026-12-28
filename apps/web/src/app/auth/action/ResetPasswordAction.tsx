'use client'

import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Link from 'next/link'
import { checkResetCode, confirmNewPassword } from '@fulbito/firebase'
import { MIN_PASSWORD_LENGTH } from '@fulbito/utils'
import Button from '@/components/Button'
import { buttonClasses } from '@/components/button-classes'
import AuthCard from '@/components/auth/AuthCard'
import PasswordInput from '@/components/auth/PasswordInput'
import { useAuthErrorMessage } from '@/hooks/use-auth-error-message'

type Phase =
  | { kind: 'checking' }
  | { kind: 'invalid'; error: unknown }
  | { kind: 'ready'; email: string }
  | { kind: 'done' }

export default function ResetPasswordAction({ oobCode }: { oobCode: string }) {
  const { t } = useTranslation()
  const authErrorMessage = useAuthErrorMessage()
  const [phase, setPhase] = useState<Phase>({ kind: 'checking' })
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    checkResetCode(oobCode)
      .then((email) => !cancelled && setPhase({ kind: 'ready', email }))
      .catch((checkError) => !cancelled && setPhase({ kind: 'invalid', error: checkError }))
    return () => {
      cancelled = true
    }
  }, [oobCode])

  const passwordsMismatch = confirmation.length > 0 && password !== confirmation
  const canSave = password.length > 0 && password === confirmation

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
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
        <p role="status" aria-busy="true">
          {t('Verificando el enlace…')}
        </p>
      </AuthCard>
    )
  }

  if (phase.kind === 'invalid') {
    return (
      <AuthCard eyebrow={t('Seguridad')} title={t('Enlace no válido')}>
        <p role="alert">{authErrorMessage(phase.error)}</p>
        <Link href="/login" className={buttonClasses({ className: 'w-full' })}>
          {t('Volver a iniciar sesión')}
        </Link>
      </AuthCard>
    )
  }

  if (phase.kind === 'done') {
    return (
      <AuthCard eyebrow={t('Seguridad')} title={t('¡Contraseña actualizada!')}>
        <p role="status">{t('Ya podés iniciar sesión con tu nueva contraseña.')}</p>
        <Link href="/login" className={buttonClasses({ className: 'w-full' })}>
          {t('Iniciar sesión')}
        </Link>
      </AuthCard>
    )
  }

  return (
    <AuthCard eyebrow={t('Seguridad')} title={t('Restablecé tu contraseña')}>
      <p>
        {t('Elegí una contraseña nueva para')}
        <strong className="block [overflow-wrap:anywhere]">{phase.email}</strong>
      </p>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="new-password" className="mb-1 block text-sm text-gray-700">
            {t('Nueva contraseña')}
          </label>
          <PasswordInput
            id="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            aria-describedby={error ? 'reset-error' : 'reset-hint'}
            aria-invalid={Boolean(error)}
            className="w-full rounded border px-3 py-2"
            autoComplete="new-password"
            minLength={MIN_PASSWORD_LENGTH}
            required
          />
          <p id="reset-hint" className="mt-1 text-xs text-gray-500">
            {t('Mínimo {{MIN_PASSWORD_LENGTH}} caracteres.', { MIN_PASSWORD_LENGTH })}
          </p>
        </div>
        <div>
          <label htmlFor="confirm-password" className="mb-1 block text-sm text-gray-700">
            {t('Repetí la contraseña')}
          </label>
          <PasswordInput
            id="confirm-password"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            aria-describedby={passwordsMismatch ? 'confirm-error' : undefined}
            aria-invalid={passwordsMismatch}
            className={`w-full rounded border px-3 py-2 ${passwordsMismatch ? 'border-orange-700' : ''}`}
            autoComplete="new-password"
            minLength={MIN_PASSWORD_LENGTH}
            required
          />
          <p id="confirm-error" aria-live="polite" className="mt-1 min-h-4 text-xs text-orange-700">
            {passwordsMismatch ? t('Las contraseñas no coinciden.') : ''}
          </p>
        </div>
        {error && (
          <p id="reset-error" role="alert" className="text-sm text-orange-700">
            {error}
          </p>
        )}
        <Button type="submit" disabled={saving || !canSave} aria-busy={saving} className="w-full">
          {saving ? t('Guardando…') : t('Guardar contraseña')}
        </Button>
      </form>
    </AuthCard>
  )
}
