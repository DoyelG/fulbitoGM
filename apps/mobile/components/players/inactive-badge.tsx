import { StyleSheet, Text, View } from 'react-native'
import { ContrastColors } from '@/constants/theme'
import { useTranslation } from 'react-i18next'

export function InactiveBadge({ inactive }: { inactive?: boolean }) {
  const { t } = useTranslation()
  if (!inactive) return null
  return (
    <View style={styles.badge} accessibilityLabel={t('Jugador inactivo')}>
      <Text style={styles.text}>{t('Inactivo')}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: ContrastColors.scrim,
  },
  text: {
    color: ContrastColors.onColor,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
})
