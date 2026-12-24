import { MIN_PASSWORD_LENGTH } from './password'

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  'auth/user-not-found': 'No encontramos una cuenta con ese email.',
  'auth/wrong-password': 'Email o contraseña incorrectos.',
  'auth/invalid-credential': 'Email o contraseña incorrectos.',
  'auth/invalid-login-credentials': 'Email o contraseña incorrectos.',
  'auth/invalid-email': 'El email no es válido.',
  'auth/missing-email': 'Ingresá tu email.',
  'auth/missing-password': 'Ingresá tu contraseña.',
  'auth/email-already-in-use': 'Ya existe una cuenta con ese email.',
  'auth/weak-password': `La contraseña tiene que tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`,
  'functions/unauthenticated': 'Tenés que iniciar sesión.',
  'functions/internal': 'No pudimos enviar el correo. Probá de nuevo en un rato.',
  'auth/expired-action-code': 'El enlace venció. Pedí uno nuevo.',
  'auth/invalid-action-code': 'El enlace no es válido o ya se usó. Pedí uno nuevo.',
  'auth/user-disabled': 'Esta cuenta está deshabilitada.',
  'auth/too-many-requests': 'Demasiados intentos. Esperá unos minutos y probá de nuevo.',
  'auth/network-request-failed': 'No hay conexión. Revisá tu internet y probá de nuevo.',
  'auth/operation-not-allowed': 'Este método de inicio de sesión no está habilitado.',
  'auth/popup-closed-by-user': 'Cerraste la ventana de Google antes de terminar.',
  'auth/cancelled-popup-request': 'Cerraste la ventana de Google antes de terminar.',
  'auth/popup-blocked': 'El navegador bloqueó la ventana de Google. Habilitá los pop-ups y probá de nuevo.',
  'auth/account-exists-with-different-credential':
    'Ya existe una cuenta con ese email usando otro método de inicio de sesión.',
}

const RATE_LIMIT_CODE = 'functions/resource-exhausted'
const SERVER_MESSAGE_CODES = [RATE_LIMIT_CODE, 'functions/invalid-argument']

const DEFAULT_AUTH_ERROR = 'No pudimos completar la operación. Probá de nuevo.'

export function authErrorCode(error: unknown): string | null {
  if (typeof error === 'object' && error !== null && 'code' in error && typeof error.code === 'string') {
    return error.code
  }
  if (error instanceof Error) {
    return error.message.match(/auth\/[a-z-]+/)?.[0] ?? null
  }
  return null
}

export function authServerMessage(error: unknown): string | null {
  const code = authErrorCode(error)
  if (code && SERVER_MESSAGE_CODES.includes(code) && error instanceof Error) return error.message
  return null
}

export function authErrorMessage(error: unknown): string {
  const serverMessage = authServerMessage(error)
  if (serverMessage) return serverMessage
  const code = authErrorCode(error)
  return (code && AUTH_ERROR_MESSAGES[code]) || DEFAULT_AUTH_ERROR
}

export function isRateLimitError(error: unknown): boolean {
  return authErrorCode(error) === RATE_LIMIT_CODE
}
