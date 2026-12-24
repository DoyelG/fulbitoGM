import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native'
import { Stack, useRouter, useSegments } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useEffect, useState } from 'react'
import 'react-native-reanimated'
import { useFonts } from 'expo-font'
import * as SplashScreen from 'expo-splash-screen'

import { useColorScheme } from '@/hooks/use-color-scheme'
import { FirebaseAuthProvider, useFirebaseAuth } from '@/contexts/FirebaseAuthContext'
import { I18nProvider } from '@/contexts/I18nContext'
import { TournamentProvider } from '@/contexts/TournamentContext'
import { UnreadCommentsProvider } from '@/contexts/UnreadCommentsContext'
import AnimatedSplash from '@/components/AnimatedSplash'
import LinkPlayerModal from '@/components/players/link-player/link-player-modal'
import PushNotificationsInit from '@/components/push-notifications-init'

export const unstable_settings = {
  anchor: '(tabs)',
}

SplashScreen.preventAutoHideAsync()

function AuthGuard() {
  const { user, loading } = useFirebaseAuth()
  const router = useRouter()
  const segments = useSegments()

  useEffect(() => {
    if (loading) return
    const inLogin = segments[0] === 'login'
    const inOpenRoute = segments[0] === 'auth'
    if (!user && !inLogin && !inOpenRoute) {
      router.replace('/login')
    } else if (user && inLogin) {
      router.replace('/(tabs)/home')
    }
  }, [user, loading, segments, router])

  return null
}

const MIN_VISIBLE_MS = 1600

function SplashGate() {
  const { loading } = useFirebaseAuth()
  const [visible, setVisible] = useState(true)
  const [minElapsed, setMinElapsed] = useState(false)

  useEffect(() => {
    if (!loading) SplashScreen.hideAsync()
  }, [loading])

  useEffect(() => {
    const timer = setTimeout(() => setMinElapsed(true), MIN_VISIBLE_MS)
    return () => clearTimeout(timer)
  }, [])

  if (!visible) return null

  return <AnimatedSplash ready={!loading && minElapsed} onFinish={() => setVisible(false)} />
}

export default function RootLayout() {
  const colorScheme = useColorScheme()
  const [fontsLoaded] = useFonts({
    Montserrat_400Regular: require('../assets/fonts/Montserrat_400Regular.ttf'),
    Montserrat_400Regular_Italic: require('../assets/fonts/Montserrat_400Regular_Italic.ttf'),
    Montserrat_500Medium: require('../assets/fonts/Montserrat_500Medium.ttf'),
    Montserrat_600SemiBold: require('../assets/fonts/Montserrat_600SemiBold.ttf'),
    Montserrat_700Bold: require('../assets/fonts/Montserrat_700Bold.ttf'),
    Montserrat_800ExtraBold: require('../assets/fonts/Montserrat_800ExtraBold.ttf'),
    Montserrat_800ExtraBold_Italic: require('../assets/fonts/Montserrat_800ExtraBold_Italic.ttf'),
    Montserrat_900Black: require('../assets/fonts/Montserrat_900Black.ttf'),
    Montserrat_900Black_Italic: require('../assets/fonts/Montserrat_900Black_Italic.ttf'),
  })

  if (!fontsLoaded) return null

  return (
    <I18nProvider>
      <FirebaseAuthProvider>
        <TournamentProvider>
          <UnreadCommentsProvider>
            <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
              <AuthGuard />
              <PushNotificationsInit />
              <LinkPlayerModal />
              <Stack>
                <Stack.Screen name="index" options={{ headerShown: false }} />
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen name="login" options={{ headerShown: false }} />
                <Stack.Screen name="auth/action" options={{ headerShown: false }} />
              </Stack>
              <StatusBar style="auto" />
              <SplashGate />
            </ThemeProvider>
          </UnreadCommentsProvider>
        </TournamentProvider>
      </FirebaseAuthProvider>
    </I18nProvider>
  )
}
