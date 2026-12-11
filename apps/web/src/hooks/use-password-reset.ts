import { resetPassword } from '@fulbito/firebase'
import { isValidEmail } from '@fulbito/utils'
import { useEffect, useState } from 'react'

const RESET_COOLDOWN_IN_SECONDS = 60

export type PasswordResetResult = 'sent' | 'invalid-email' | 'cooling-down'

export function usePasswordReset() {
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setTimeout(() => setCooldown((seconds) => seconds - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  const requestReset = async (email: string): Promise<PasswordResetResult> => {
    if (cooldown > 0) return 'cooling-down'
    if (!isValidEmail(email)) return 'invalid-email'

    setCooldown(RESET_COOLDOWN_IN_SECONDS)
    try {
      await resetPassword(email.trim())
    } catch (error) {
      setCooldown(0)
      throw error
    }
    return 'sent'
  }

  return { cooldown, requestReset }
}
