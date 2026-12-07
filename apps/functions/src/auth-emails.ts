import { getAuth } from 'firebase-admin/auth'
import { logger } from 'firebase-functions'
import { HttpsError, onCall } from 'firebase-functions/https'
import { defineString } from 'firebase-functions/params'

import { checkAndRecordSend, LIMITS } from './email/rate-limit'
import { GMAIL_APP_PASSWORD, sendEmail } from './email/send-email'
import { type EmailAssets, passwordResetEmail, verificationEmail } from './email/templates'

const APP_WEB_URL = defineString('APP_WEB_URL')

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const EMAIL_MAX_LENGTH = 254
const EMAIL_LIMITS = [LIMITS.emailCooldown, LIMITS.emailHourly]
const SEND_FAILED_MESSAGE = 'No pudimos enviar el correo. Probá de nuevo en un rato.'
const DONE = { ok: true }
const USER_NOT_FOUND_CODE = 'auth/user-not-found'

function readValidEmail(data: unknown): string | null {
  if (typeof data !== 'object' || data === null || !('email' in data)) return null
  if (typeof data.email !== 'string') return null

  const email = data.email.trim().toLowerCase()
  const isValid = email.length <= EMAIL_MAX_LENGTH && EMAIL_PATTERN.test(email)
  return isValid ? email : null
}

function errorCodeOf(error: unknown): string {
  return typeof error === 'object' && error !== null && 'code' in error ? String(error.code) : 'unknown'
}

function actionLinkSettings() {
  return { url: APP_WEB_URL.value() }
}

// Firebase builds the link on its own domain; the web page only needs the mode and the one-time code.
function ownActionLink(firebaseLink: string): string {
  const params = new URL(firebaseLink).searchParams
  const mode = params.get('mode')
  const oobCode = params.get('oobCode')
  if (!mode || !oobCode) throw new Error('The action link has no mode or code')

  return `${APP_WEB_URL.value()}/auth/action?mode=${mode}&oobCode=${oobCode}`
}

// Mail clients only load images from a public URL, so the app's own files are served from the web.
function emailAssets(): EmailAssets {
  const webUrl = APP_WEB_URL.value()
  return {
    logoUrl: new URL('/logo-ball.png', webUrl).toString(),
    backgroundUrl: new URL('/scoreboard-ball.jpg', webUrl).toString(),
  }
}

export const sendVerificationEmail = onCall({ secrets: [GMAIL_APP_PASSWORD] }, async (request) => {
  const user = request.auth
  if (!user) throw new HttpsError('unauthenticated', 'Tenés que iniciar sesión.')

  const email = user.token.email?.toLowerCase()
  if (!email) throw new HttpsError('failed-precondition', 'Tu cuenta no tiene un email asociado.')
  if (user.token.email_verified) return DONE

  await checkAndRecordSend(`verify:${email}`, EMAIL_LIMITS)

  try {
    const firebaseLink = await getAuth().generateEmailVerificationLink(email, actionLinkSettings())
    await sendEmail({ to: email, ...verificationEmail(ownActionLink(firebaseLink), emailAssets()) })
  } catch (error) {
    logger.error('Verification email was not sent', { code: errorCodeOf(error) })
    throw new HttpsError('internal', SEND_FAILED_MESSAGE)
  }

  return DONE
})

export const sendPasswordReset = onCall({ secrets: [GMAIL_APP_PASSWORD] }, async (request) => {
  const email = readValidEmail(request.data)
  if (!email) throw new HttpsError('invalid-argument', 'Ingresá un email válido.')

  await checkAndRecordSend(`reset:${email}`, EMAIL_LIMITS)

  try {
    const firebaseLink = await getAuth().generatePasswordResetLink(email, actionLinkSettings())
    await sendEmail({ to: email, ...passwordResetEmail(ownActionLink(firebaseLink), emailAssets()) })
  } catch (error) {
    const code = errorCodeOf(error)
    if (code === USER_NOT_FOUND_CODE) logger.info('Password reset requested for an unknown email')
    else logger.error('Password reset email was not sent', { code })
  }

  return DONE
})
