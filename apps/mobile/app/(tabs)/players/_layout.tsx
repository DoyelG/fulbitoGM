import { Stack } from 'expo-router'
import { useTranslation } from 'react-i18next'

export default function PlayersLayout() {
  const { t } = useTranslation()
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" options={{ title: t('Jugadores') }} />
      <Stack.Screen name="new" options={{ title: t('Nuevo jugador'), headerShadowVisible: false }} />
      <Stack.Screen name="[id]" options={{ title: t('Detalle jugador') }} />
      <Stack.Screen name="edit/[id]" options={{ title: t('Editar jugador') }} />
    </Stack>
  )
}
