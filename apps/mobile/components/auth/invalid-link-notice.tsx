import { useTranslation } from 'react-i18next'

import AuthCard from './auth-card'
import AuthError from './auth-error'

export default function InvalidLinkNotice({ message }: { message?: string }) {
  const { t } = useTranslation()

  return (
    <AuthCard eyebrow={t('Enlace')} title={t('Enlace no válido')}>
      <AuthError message={message ?? t('Este enlace está incompleto o ya no sirve. Pedí uno nuevo desde la app.')} />
    </AuthCard>
  )
}
