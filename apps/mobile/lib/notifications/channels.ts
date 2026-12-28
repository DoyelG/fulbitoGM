import notifee, { AndroidImportance } from 'react-native-notify-kit'

import { Colors } from '@/constants/theme'
import { getI18nInstance } from '@/lib/i18n/i18n'
import { loadLocale } from '@/lib/i18n/locale-storage'

export const MATCHES_CHANNEL_ID = 'matches'

export const NOTIFICATION_ANDROID_STYLE = {
  channelId: MATCHES_CHANNEL_ID,
  smallIcon: 'notification_small',
  color: Colors.light.primary,
  pressAction: { id: 'default', launchActivity: 'default' },
} as const

export async function ensureNotificationChannels(): Promise<void> {
  const locale = await loadLocale()
  await notifee.createChannel({
    id: MATCHES_CHANNEL_ID,
    name: getI18nInstance(locale).t('Partidos'),
    importance: AndroidImportance.HIGH,
  })
}
