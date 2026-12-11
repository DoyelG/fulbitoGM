import { useLocalSearchParams } from 'expo-router'

import InvalidLinkNotice from '@/components/auth/invalid-link-notice'
import ResetPasswordAction from '@/components/auth/reset-password-action'
import VerifyEmailAction from '@/components/auth/verify-email-action'

type Params = { mode?: string | string[]; oobCode?: string | string[] }

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value
}

export default function AuthActionScreen() {
  const params = useLocalSearchParams<Params>()
  const mode = firstValue(params.mode)
  const oobCode = firstValue(params.oobCode)

  if (oobCode && mode === 'verifyEmail') return <VerifyEmailAction oobCode={oobCode} />
  if (oobCode && mode === 'resetPassword') return <ResetPasswordAction oobCode={oobCode} />

  return <InvalidLinkNotice />
}
