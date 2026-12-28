'use client'

import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { EnvelopeIcon } from '@heroicons/react/24/outline'
import { resendVerificationEmail } from '@fulbito/firebase'
import Button from '@/components/Button'
import MailNotice from '@/components/auth/MailNotice'
import { useFirebaseAuth } from '@/contexts/FirebaseAuthContext'
import { useAuthErrorMessage } from '@/hooks/use-auth-error-message'

type Status = { tone: 'info' | 'error' | 'sent'; text: string }

export default function VerifyEmailNotice({ email }: { email: string }) {
  const { t } = useTranslation()
  const authErrorMessage = useAuthErrorMessage()
  const { refreshUser } = useFirebaseAuth()
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState<Status | null>(null)

  const run = async (action: () => Promise<Status | null>) => {
    setBusy(true)
    setStatus(null)
    try {
      setStatus(await action())
    } catch (error) {
      setStatus({ tone: 'error', text: authErrorMessage(error) })
    } finally {
      setBusy(false)
    }
  }

  const resend = () =>
    run(async () => {
      await resendVerificationEmail()
      return { tone: 'sent', text: t('Te mandamos un email a {{email}}.', { email }) }
    })

  const checkVerified = () =>
    run(async () => {
      await refreshUser()
      return { tone: 'info', text: t('Todavía no está verificado. Abrí el link del email y probá de nuevo.') }
    })

  return (
    <section aria-labelledby="verify-email-title" className="mb-8 rounded-xl border border-amber-300 bg-amber-50 p-4">
      <h2 id="verify-email-title" className="flex items-center gap-2 font-semibold text-gray-900">
        <EnvelopeIcon className="h-5 w-5 text-amber-700" aria-hidden />
        {t('Verificá tu email para ver tus torneos')}
      </h2>
      <p className="mt-1 text-sm text-gray-800">
        <Trans
          i18nKey="Te mandamos un link a <link>{{email}}</link>. Para crear torneos y ver tus torneos e invitaciones necesitás tener el email verificado."
          values={{ email }}
          components={{ link: <span className="font-medium" /> }}
        />
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button type="button" variant="secondary" disabled={busy} onClick={resend}>
          {t('Reenviar email')}
        </Button>
        <Button type="button" disabled={busy} aria-busy={busy} onClick={checkVerified}>
          {t('Ya lo verifiqué')}
        </Button>
      </div>
      {status?.tone === 'sent' && (
        <MailNotice title={t('Revisá tu correo')} message={status.text} email={email} className="mt-3" />
      )}
      {status && status.tone !== 'sent' && (
        <p
          role={status.tone === 'error' ? 'alert' : 'status'}
          className={`mt-3 text-sm ${status.tone === 'error' ? 'text-orange-700' : 'text-gray-800'}`}
        >
          {status.text}
        </p>
      )}
    </section>
  )
}
