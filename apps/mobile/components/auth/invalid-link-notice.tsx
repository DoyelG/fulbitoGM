import AuthCard from './auth-card'
import AuthError from './auth-error'

const DEFAULT_MESSAGE = 'Este enlace está incompleto o ya no sirve. Pedí uno nuevo desde la app.'

export default function InvalidLinkNotice({ message }: { message?: string }) {
  return (
    <AuthCard eyebrow="Enlace" title="Enlace no válido">
      <AuthError message={message ?? DEFAULT_MESSAGE} />
    </AuthCard>
  )
}
