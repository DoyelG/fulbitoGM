import {
  getInitialNotification,
  getMessaging,
  onMessage,
  onNotificationOpenedApp,
  type RemoteMessage,
} from '@react-native-firebase/messaging'
import { Linking } from 'react-native'
import notifee, { EventType, type Event, type FcmRemoteMessage } from 'react-native-notify-kit'

import { ensureNotificationChannels, MATCHES_CHANNEL_ID } from '@/lib/notifications/channels'

const CHAT_PUSH_TYPE = 'chat'
const MATCH_REMINDER_PUSH_TYPE = 'match-reminder'

export async function configurePushNotificationDisplay(): Promise<void> {
  await notifee.setFcmConfig({ defaultChannelId: MATCHES_CHANNEL_ID })
  await ensureNotificationChannels()
}

async function displayPushNotification(remoteMessage: FcmRemoteMessage): Promise<void> {
  await ensureNotificationChannels()
  await notifee.handleFcmMessage(remoteMessage)
}

function toPushNotificationRemoteMessage({ messageId, data, notification }: RemoteMessage): FcmRemoteMessage {
  const stringEntries = Object.entries(data ?? {}).filter(
    (entry): entry is [string, string] => typeof entry[1] === 'string',
  )
  return {
    messageId,
    data: Object.fromEntries(stringEntries),
    notification: { title: notification?.title, body: notification?.body },
  }
}

export function listenForForegroundPushNotifications(): () => void {
  return onMessage(getMessaging(), (remoteMessage) => {
    if (remoteMessage.data?.type === CHAT_PUSH_TYPE) return
    displayPushNotification(toPushNotificationRemoteMessage(remoteMessage)).catch(() => undefined)
  })
}

const ALLOWED_URL_HOSTS = new Set(['maps.app.goo.gl', 'maps.google.com', 'www.google.com'])

function isAllowedUrl(raw: string): boolean {
  try {
    const url = new URL(raw)
    return url.protocol === 'https:' && ALLOWED_URL_HOSTS.has(url.hostname)
  } catch {
    return false
  }
}

export function openAllowedUrl(url: unknown): boolean {
  if (typeof url !== 'string' || !isAllowedUrl(url)) return false
  Linking.openURL(url).catch(() => undefined)
  return true
}

function openNotificationUrl({ type, detail }: Event): void {
  if (type === EventType.PRESS) openAllowedUrl(detail.notification?.data?.url)
}

notifee.onBackgroundEvent(async (event) => openNotificationUrl(event))

export function listenForNotificationPresses(): () => void {
  return notifee.onForegroundEvent(openNotificationUrl)
}

export type PushOpenTarget = { type: 'chat' | 'match-reminder'; tournamentId: string; url?: string }

function pushOpenTarget(remoteMessage: RemoteMessage | null): PushOpenTarget | null {
  const data = remoteMessage?.data
  const type = data?.type
  if (type !== CHAT_PUSH_TYPE && type !== MATCH_REMINDER_PUSH_TYPE) return null
  if (typeof data?.tournamentId !== 'string' || !data.tournamentId) return null
  return { type, tournamentId: data.tournamentId, url: typeof data.url === 'string' ? data.url : undefined }
}

export function listenForPushNotificationOpens(onOpen: (target: PushOpenTarget) => void): () => void {
  const messaging = getMessaging()
  getInitialNotification(messaging)
    .then((remoteMessage) => {
      const target = pushOpenTarget(remoteMessage)
      if (target) onOpen(target)
    })
    .catch(() => undefined)
  return onNotificationOpenedApp(messaging, (remoteMessage) => {
    const target = pushOpenTarget(remoteMessage)
    if (target) onOpen(target)
  })
}
