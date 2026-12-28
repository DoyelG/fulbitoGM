'use server'

import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import { isSupportedLocale } from '@fulbito/utils'
import { LOCALE_COOKIE } from './locale-cookie'

const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365

export async function setLocale(requestedLocale: string) {
  if (!isSupportedLocale(requestedLocale)) return

  const cookieStore = await cookies()
  cookieStore.set(LOCALE_COOKIE, requestedLocale, {
    path: '/',
    maxAge: ONE_YEAR_IN_SECONDS,
    sameSite: 'lax',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
  })

  revalidatePath('/', 'layout')
}
