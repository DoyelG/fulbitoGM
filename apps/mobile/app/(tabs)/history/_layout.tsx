import { Stack, Tabs } from 'expo-router'
import { useTranslation } from 'react-i18next'

export default function HistoryLayout() {
  const { t } = useTranslation()
  return (
    <>
      <Tabs.Screen
        options={{
          title: t('Historial'),
        }}
      />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" options={{ title: t('Historial') }} />
        <Stack.Screen name="[id]" options={{ title: t('Partido') }} />
        <Stack.Screen name="new" options={{ title: t('Nuevo partido') }} />
        <Stack.Screen name="edit/[id]" options={{ title: t('Editar partido') }} />
      </Stack>
    </>
  )
}
