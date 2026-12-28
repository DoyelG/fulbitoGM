'use client'

import { ArrowTopRightOnSquareIcon, EnvelopeIcon } from '@heroicons/react/24/outline'
import { useTranslation } from 'react-i18next'
import { getMailboxLink } from '@fulbito/utils'
import { buttonClasses } from '@/components/button-classes'

export type MailNoticeProps = {
  title: string
  message: string
  email: string
  className?: string
}

export default function MailNotice({ title, message, email, className = '' }: MailNoticeProps) {
  const { t } = useTranslation()
  const mailbox = getMailboxLink(email)

  return (
    <div role="status" className={`flex gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4 ${className}`}>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
        <EnvelopeIcon className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="min-w-0 space-y-3">
        <div>
          <p className="font-semibold text-gray-900">{title}</p>
          <p className="mt-0.5 text-sm text-gray-700">{message}</p>
        </div>
        {mailbox && (
          <a
            href={mailbox.url}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClasses({ variant: 'tertiary', size: 'sm', className: 'min-h-9' })}
          >
            {t('Abrir {{provider}}', { provider: mailbox.providerName })}
            <ArrowTopRightOnSquareIcon className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only">{t('(se abre en una pestaña nueva)')}</span>
          </a>
        )}
      </div>
    </div>
  )
}
