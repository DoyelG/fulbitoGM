import { useTranslation } from 'react-i18next'
import { getDateLocale } from '@fulbito/utils'

export function useDateLocale(): string {
  const { i18n } = useTranslation()
  return getDateLocale(i18n.language)
}
