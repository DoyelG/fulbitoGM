'use client'

import { useTranslation } from 'react-i18next'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { MIN_PASSWORD_LENGTH } from '@fulbito/utils'
import { useFirebaseAuth } from '@/contexts/FirebaseAuthContext'
import Button from '@/components/Button'
import AuthBackdrop from '@/components/auth/AuthBackdrop'
import AuthCard from '@/components/auth/AuthCard'
import AuthTabs from '@/components/auth/AuthTabs'
import MailNotice from '@/components/auth/MailNotice'
import PasswordInput from '@/components/auth/PasswordInput'
import { useAuthErrorMessage } from '@/hooks/use-auth-error-message'
import { usePasswordReset } from '@/hooks/use-password-reset'

const INPUT_CLASS =
  'w-full rounded-xl border border-gray-300 px-3 py-2.5 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30'

const RESET_NOTICE = 'Si existe una cuenta con ese email, te enviamos un enlace para restablecer tu contraseña.'

export default function LoginPage() {
  const { t } = useTranslation()
  const authErrorMessage = useAuthErrorMessage()
  const [mode, setMode] = useState<'signin' | 'register'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [emailInvalid, setEmailInvalid] = useState(false)
  const { cooldown, requestReset } = usePasswordReset()
  const router = useRouter()
  const { signIn, register, signInWithGoogle } = useFirebaseAuth()

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError(null)
    setNotice(null)
    setLoading(true)
    try {
      if (mode === 'register') {
        await register(email, password)
      } else {
        await signIn(email, password)
      }
      router.push('/')
    } catch (err) {
      setError(authErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  const onForgotPassword = async () => {
    setError(null)
    setNotice(null)
    try {
      const result = await requestReset(email)
      if (result === 'invalid-email') {
        setEmailInvalid(true)
        setError(t('Ingresá un email válido para recuperar tu contraseña.'))
        return
      }
      if (result === 'sent') setNotice(t(RESET_NOTICE))
    } catch (resetError) {
      setError(authErrorMessage(resetError))
    }
  }

  const isSignin = mode === 'signin'

  return (
    <AuthBackdrop>
      <AuthCard
        eyebrow={isSignin ? t('Bienvenido') : t('Nuevo en FulbitoApp')}
        title={isSignin ? t('Iniciá sesión') : t('Creá tu cuenta')}
        tabs={
          <AuthTabs
            label={t('Elegí una opción')}
            tabs={[
              { id: 'signin', label: t('Iniciar sesión') },
              { id: 'register', label: t('Registrarse') },
            ]}
            value={mode}
            onChange={setMode}
          />
        }
      >
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="mb-1 block text-sm font-medium text-gray-700">
              {t('Email')}
            </label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                setEmailInvalid(false)
              }}
              aria-invalid={emailInvalid}
              aria-describedby={emailInvalid ? 'login-error' : undefined}
              className={`${INPUT_CLASS} ${emailInvalid ? 'border-orange-700' : ''}`}
              autoComplete="email"
              required
            />
          </div>
          <div>
            <label htmlFor="login-password" className="mb-1 block text-sm font-medium text-gray-700">
              {t('Contraseña')}
            </label>
            <PasswordInput
              id="login-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={INPUT_CLASS}
              autoComplete={isSignin ? 'current-password' : 'new-password'}
              required
              minLength={MIN_PASSWORD_LENGTH}
            />
          </div>
          {error && (
            <div
              id="login-error"
              role="alert"
              className="rounded-xl border border-orange-200 bg-orange-50 px-3 py-2 text-sm text-orange-800"
            >
              {error}
            </div>
          )}
          <Button type="submit" className="w-full py-2.5" disabled={loading}>
            {loading ? t('Procesando…') : isSignin ? t('Entrar') : t('Crear cuenta')}
          </Button>
          {isSignin && (
            <button
              type="button"
              onClick={onForgotPassword}
              disabled={loading || cooldown > 0}
              className="mx-auto block min-h-11 rounded px-3 text-sm font-medium text-primary underline underline-offset-2 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:text-gray-500 disabled:no-underline disabled:hover:bg-transparent"
            >
              {cooldown > 0 ? t('Reenviar en {{cooldown}}s', { cooldown }) : t('¿Olvidaste tu contraseña?')}
            </button>
          )}
          {notice && <MailNotice title={t('Revisá tu correo')} message={notice} email={email} />}
        </form>
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200" />
          </div>
          <div className="relative flex justify-center text-xs text-gray-500">
            <span className="bg-white px-2">{t('o')}</span>
          </div>
        </div>
        <Button
          variant="secondary"
          onClick={async () => {
            setError(null)
            setLoading(true)
            try {
              await signInWithGoogle()
              router.push('/')
            } catch (signInError) {
              setError(authErrorMessage(signInError))
            } finally {
              setLoading(false)
            }
          }}
          disabled={loading}
          className="w-full py-2.5"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          {t('Continuar con Google')}
        </Button>
      </AuthCard>
    </AuthBackdrop>
  )
}
