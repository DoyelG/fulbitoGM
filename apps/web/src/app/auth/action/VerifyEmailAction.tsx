'use client'

import { useState } from 'react'
import Link from 'next/link'
import { confirmEmail } from '@fulbito/firebase'
import { authErrorMessage } from '@fulbito/utils'
import Button, { buttonClasses } from '@/components/Button'
import AuthCard from '@/components/auth/AuthCard'
import { useFirebaseAuth } from '@/contexts/FirebaseAuthContext'

type Status = 'idle' | 'loading' | 'done' | 'error'

export default function VerifyEmailAction({ oobCode }: { oobCode: string }) {
  const { user, refreshUser } = useFirebaseAuth()
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState<string | null>(null)

  // The email is confirmed only on click: mail scanners open links on their own and would burn the code.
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
      <AuthCard eyebrow="Verificación" title="¡Email confirmado!">
        <p role="status">Tu cuenta ya está activa. Ya podés usar FulbitoApp.</p>
        <Link href="/" className={buttonClasses({ className: 'w-full' })}>
          Ir a la app
        </Link>
      </AuthCard>
    )
  }

  return (
    <AuthCard eyebrow="Verificación" title="Confirmá tu email">
      <p>Un último paso: tocá el botón para terminar de activar tu cuenta.</p>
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
        {status === 'loading' ? 'Confirmando…' : 'Confirmar email'}
      </Button>
    </AuthCard>
  )
}
