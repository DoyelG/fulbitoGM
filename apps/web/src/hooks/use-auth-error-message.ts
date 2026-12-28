import { describeAuthError } from '@fulbito/utils'
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'

export function useAuthErrorMessage() {
  const { t } = useTranslation()

  return useCallback(
    (error: unknown): string => {
      const { translationKey, values } = describeAuthError(error)
      return t(translationKey, values)
    },
    [t],
  )
}
