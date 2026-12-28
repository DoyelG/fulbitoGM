import { getDateLocale } from '@fulbito/utils'
import { useTranslation } from 'react-i18next'

export function useDateLocale(): string {
  const { i18n } = useTranslation()
  return getDateLocale(i18n.language)
}
