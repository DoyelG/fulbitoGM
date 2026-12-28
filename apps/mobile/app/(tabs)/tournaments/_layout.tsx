import { Stack } from 'expo-router'
import { useTranslation } from 'react-i18next'

export default function TournamentsLayout() {
  const { t } = useTranslation()
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" options={{ title: t('Mis torneos') }} />
      <Stack.Screen name="[id]/members" options={{ title: t('Miembros') }} />
    </Stack>
  )
}
