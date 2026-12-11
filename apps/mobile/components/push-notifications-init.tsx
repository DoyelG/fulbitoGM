import { useRouter } from 'expo-router'
import { useEffect } from 'react'

import { useTournaments } from '@/contexts/TournamentContext'
import { usePushToken } from '@/hooks/use-push-token'
import {
  configurePushNotificationDisplay,
  listenForForegroundPushNotifications,
  listenForNotificationPresses,
  listenForPushNotificationOpens,
  openAllowedUrl,
} from '@/lib/notifications/push-notification-display'

export default function PushNotificationsInit() {
  usePushToken()
  const router = useRouter()
  const { setActiveTournament } = useTournaments()

  useEffect(() => {
    configurePushNotificationDisplay().catch(() => undefined)
    const stopListeningForPushes = listenForForegroundPushNotifications()
    const stopListeningForPresses = listenForNotificationPresses()
    const stopListeningForOpens = listenForPushNotificationOpens(({ type, tournamentId, url }) => {
      if (type === 'chat') {
        router.navigate({ pathname: '/messages', params: { tournamentId } })
        return
      }
      if (openAllowedUrl(url)) return
      setActiveTournament(tournamentId)
      router.navigate('/home')
    })
    return () => {
      stopListeningForOpens()
      stopListeningForPushes()
      stopListeningForPresses()
    }
  }, [router, setActiveTournament])

  return null
}
