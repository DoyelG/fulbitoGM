import { ActivityIndicator, StyleSheet, Text, View } from 'react-native'

import { useAppTheme } from '@/hooks/use-theme'
import { useTranslation } from 'react-i18next'

export function HistoryLoading() {
  const { t } = useTranslation()
  const { colors } = useAppTheme()
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.primaryText} />
      <Text style={[styles.text, { color: colors.muted }]}>{t('Cargando historial…')}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  text: {
    fontSize: 14,
  },
})
