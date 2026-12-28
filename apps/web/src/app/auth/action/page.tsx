import Link from 'next/link'
import { buttonClasses } from '@/components/button-classes'
import AuthCard from '@/components/auth/AuthCard'
import { getServerI18n } from '@/lib/i18n/server'
import ResetPasswordAction from './ResetPasswordAction'
import VerifyEmailAction from './VerifyEmailAction'

type SearchParams = Promise<{ mode?: string | string[]; oobCode?: string | string[] }>

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value
}

export default async function AuthActionPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const mode = firstValue(params.mode)
  const oobCode = firstValue(params.oobCode)

  if (oobCode && mode === 'verifyEmail') return <VerifyEmailAction oobCode={oobCode} />
  if (oobCode && mode === 'resetPassword') return <ResetPasswordAction oobCode={oobCode} />

  const { t } = await getServerI18n()

  return (
    <AuthCard eyebrow={t('Enlace')} title={t('Enlace no válido')}>
      <p role="alert">{t('Este enlace está incompleto o ya no sirve. Pedí uno nuevo desde la app.')}</p>
      <Link href="/" className={buttonClasses({ className: 'w-full' })}>
        {t('Ir a la app')}
      </Link>
    </AuthCard>
  )
}
