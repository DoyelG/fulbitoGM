import { ActivityIndicator, StyleSheet, View } from 'react-native'

import { ThemedText } from '@/components/themed-text'
import { ThemedView } from '@/components/themed-view'
import { useAppTheme } from '@/hooks/use-theme'
import { useTranslation } from 'react-i18next'

export function PlayersLoading() {
  const { t } = useTranslation()
  const { colors } = useAppTheme()

  return (
    <ThemedView style={styles.centered}>
      <View style={[styles.iconWrap, { backgroundColor: colors.primarySoft }]}>
        <ActivityIndicator size="large" color={colors.primaryText} />
      </View>
      <ThemedText type="defaultSemiBold" style={styles.title}>
        {t('Cargando plantel')}
      </ThemedText>
      <ThemedText style={[styles.subtitle, { color: colors.muted }]}>{t('Un momento…')}</ThemedText>
    </ThemedView>
  )
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  iconWrap: {
    width: 88,
    height: 88,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 20,
    marginTop: 8,
  },
  subtitle: {
    marginTop: 6,
    fontSize: 15,
  },
})
