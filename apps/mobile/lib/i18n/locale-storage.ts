import { isSupportedLocale, resolveLocale, type Locale } from '@fulbito/utils'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { getLocales } from 'expo-localization'

const LOCALE_STORAGE_KEY = 'locale'

function getDeviceLocale(): Locale {
  const languageTags = getLocales().map((deviceLocale) => deviceLocale.languageTag)
  return resolveLocale(undefined, languageTags.join(','))
}

export async function loadLocale(): Promise<Locale> {
  try {
    const storedLocale = await AsyncStorage.getItem(LOCALE_STORAGE_KEY)
    if (isSupportedLocale(storedLocale)) return storedLocale
  } catch {
    return getDeviceLocale()
  }
  return getDeviceLocale()
}

export async function saveLocale(locale: Locale): Promise<void> {
  try {
    await AsyncStorage.setItem(LOCALE_STORAGE_KEY, locale)
  } catch {
    return
  }
}
