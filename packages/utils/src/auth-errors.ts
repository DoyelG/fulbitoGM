import { MIN_PASSWORD_LENGTH } from './password'

const WRONG_CREDENTIALS = 'Email o contraseña incorrectos.'
const GOOGLE_WINDOW_CLOSED = 'Cerraste la ventana de Google antes de terminar.'
const DEFAULT_AUTH_ERROR = 'No pudimos completar la operación. Probá de nuevo.'

const COOLDOWN_RATE_LIMIT = 'Ya pediste un correo hace un momento. Esperá {{count}} segundo y probá de nuevo.'
const HOURLY_RATE_LIMIT = 'Pediste varios correos seguidos. Probá de nuevo en {{count}} minuto.'
const GENERIC_RATE_LIMIT = 'Demasiados intentos. Esperá unos minutos y probá de nuevo.'

const RATE_LIMIT_CODE = 'functions/resource-exhausted'
const SECONDS_PER_MINUTE = 60

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  'auth/user-not-found': 'No encontramos una cuenta con ese email.',
  'auth/wrong-password': WRONG_CREDENTIALS,
  'auth/invalid-credential': WRONG_CREDENTIALS,
  'auth/invalid-login-credentials': WRONG_CREDENTIALS,
  'auth/invalid-email': 'El email no es válido.',
  'auth/missing-email': 'Ingresá tu email.',
  'auth/missing-password': 'Ingresá tu contraseña.',
  'auth/email-already-in-use': 'Ya existe una cuenta con ese email.',
  'auth/weak-password': 'La contraseña tiene que tener al menos {{MIN_PASSWORD_LENGTH}} caracteres.',
  'functions/unauthenticated': 'Tenés que iniciar sesión.',
  'functions/internal': 'No pudimos enviar el correo. Probá de nuevo en un rato.',
  'functions/invalid-argument': 'Ingresá un email válido.',
  'functions/failed-precondition': 'Tu cuenta no tiene un email asociado.',
  'auth/expired-action-code': 'El enlace venció. Pedí uno nuevo.',
  'auth/invalid-action-code': 'El enlace no es válido o ya se usó. Pedí uno nuevo.',
  'auth/user-disabled': 'Esta cuenta está deshabilitada.',
  'auth/too-many-requests': GENERIC_RATE_LIMIT,
  'auth/network-request-failed': 'No hay conexión. Revisá tu internet y probá de nuevo.',
  'auth/operation-not-allowed': 'Este método de inicio de sesión no está habilitado.',
  'auth/popup-closed-by-user': GOOGLE_WINDOW_CLOSED,
  'auth/cancelled-popup-request': GOOGLE_WINDOW_CLOSED,
  'auth/popup-blocked': 'El navegador bloqueó la ventana de Google. Habilitá los pop-ups y probá de nuevo.',
  'auth/account-exists-with-different-credential':
    'Ya existe una cuenta con ese email usando otro método de inicio de sesión.',
}

export type AuthErrorDescription = {
  translationKey: string
  values: { MIN_PASSWORD_LENGTH: number; count?: number }
}

type RateLimitDetails = {
  retryAfterSeconds: number
  blockedByCooldown: boolean
}

export function authErrorCode(error: unknown): string | null {
  if (typeof error === 'object' && error !== null && 'code' in error && typeof error.code === 'string') {
    return error.code
  }
  if (error instanceof Error) {
    return error.message.match(/auth\/[a-z-]+/)?.[0] ?? null
  }
  return null
}

export function isRateLimitError(error: unknown): boolean {
  return authErrorCode(error) === RATE_LIMIT_CODE
}

function readRateLimitDetails(error: unknown): RateLimitDetails | null {
  if (typeof error !== 'object' || error === null || !('details' in error)) return null

  const { details } = error
  if (typeof details !== 'object' || details === null) return null

  const { retryAfterSeconds, blockedByCooldown } = details as Record<string, unknown>
  if (typeof retryAfterSeconds !== 'number' || typeof blockedByCooldown !== 'boolean') return null

  return { retryAfterSeconds, blockedByCooldown }
}

function describeRateLimitError(error: unknown): AuthErrorDescription {
  const rateLimitDetails = readRateLimitDetails(error)
  if (!rateLimitDetails) return { translationKey: GENERIC_RATE_LIMIT, values: { MIN_PASSWORD_LENGTH } }

  if (rateLimitDetails.blockedByCooldown) {
    return {
      translationKey: COOLDOWN_RATE_LIMIT,
      values: { MIN_PASSWORD_LENGTH, count: rateLimitDetails.retryAfterSeconds },
    }
  }

  return {
    translationKey: HOURLY_RATE_LIMIT,
    values: { MIN_PASSWORD_LENGTH, count: Math.ceil(rateLimitDetails.retryAfterSeconds / SECONDS_PER_MINUTE) },
  }
}

export function describeAuthError(error: unknown): AuthErrorDescription {
  const errorCode = authErrorCode(error)
  if (errorCode === RATE_LIMIT_CODE) return describeRateLimitError(error)

  return {
    translationKey: (errorCode && AUTH_ERROR_MESSAGES[errorCode]) || DEFAULT_AUTH_ERROR,
    values: { MIN_PASSWORD_LENGTH },
  }
}
