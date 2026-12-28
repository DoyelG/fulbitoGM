import { cookies, headers } from 'next/headers'
import { resolveLocale } from '@fulbito/utils'
import { LOCALE_COOKIE } from './locale-cookie'
import { getI18nInstance } from './i18n'

export async function getServerI18n() {
  const cookieStore = await cookies()
  const requestHeaders = await headers()
  const locale = resolveLocale(cookieStore.get(LOCALE_COOKIE)?.value, requestHeaders.get('accept-language'))
  const i18n = getI18nInstance(locale)

  return { locale, i18n, t: i18n.getFixedT(locale) }
}
