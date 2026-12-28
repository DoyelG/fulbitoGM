'use client'

import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Link from 'next/link'
import { confirmEmail } from '@fulbito/firebase'
import Button from '@/components/Button'
import { buttonClasses } from '@/components/button-classes'
import AuthCard from '@/components/auth/AuthCard'
import { useFirebaseAuth } from '@/contexts/FirebaseAuthContext'
import { useAuthErrorMessage } from '@/hooks/use-auth-error-message'

type Status = 'idle' | 'loading' | 'done' | 'error'

export default function VerifyEmailAction({ oobCode }: { oobCode: string }) {
  const { t } = useTranslation()
  const authErrorMessage = useAuthErrorMessage()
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
      <AuthCard eyebrow={t('Verificación')} title={t('¡Email confirmado!')}>
        <p role="status">{t('Tu cuenta ya está activa. Ya podés usar FulbitoApp.')}</p>
        <Link href="/" className={buttonClasses({ className: 'w-full' })}>
          {t('Ir a la app')}
        </Link>
      </AuthCard>
    )
  }

  return (
    <AuthCard eyebrow={t('Verificación')} title={t('Confirmá tu email')}>
      <p>{t('Un último paso: tocá el botón para terminar de activar tu cuenta.')}</p>
      {error && (
        <p id="verify-error" role="alert" className="text-sm text-orange-700">
          {error}
        </p>
      )}
      <Button
        onClick={onConfirm}
        disabled={status === 'loading'}
        aria-busy={status === 'loading'}
        aria-describedby={error ? 'verify-error' : undefined}
        className="w-full"
      >
        {status === 'loading' ? t('Confirmando…') : t('Confirmar email')}
      </Button>
    </AuthCard>
  )
}
