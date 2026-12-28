import { PrimaryGradient } from '@/components/primary-gradient'
import { ContrastColors, Fonts, PrimaryColors, Radii, Spacing } from '@/constants/theme'
import { Ionicons } from '@expo/vector-icons'
import { isPersonalTournament } from '@fulbito/utils'
import { useTournaments } from '@/contexts/TournamentContext'
import type { TFunction } from 'i18next'
import { useRouter, type Href } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'

type MenuItem = {
  id: string
  label: string
  icon: 'time-outline' | 'people-outline' | 'football-outline' | 'bar-chart-outline'
  href: Href
  isAvailableInPersonal: boolean
}

function getMenuItems(t: TFunction): MenuItem[] {
  return [
    {
      id: 'history',
      label: t('Historial'),
      icon: 'time-outline',
      href: '/(tabs)/history',
      isAvailableInPersonal: false,
    },
    {
      id: 'players',
      label: t('Jugadores'),
      icon: 'people-outline',
      href: '/(tabs)/players',
      isAvailableInPersonal: false,
    },
    {
      id: 'match',
      label: t('Nuevo partido'),
      icon: 'football-outline',
      href: '/(tabs)/match',
      isAvailableInPersonal: true,
    },
    {
      id: 'statistics',
      label: t('Estadísticas'),
      icon: 'bar-chart-outline',
      href: '/(tabs)/statistics',
      isAvailableInPersonal: false,
    },
  ]
}

export function HomeMenuGrid() {
  const router = useRouter()
  const { t } = useTranslation()
  const { activeTournament } = useTournaments()
  const isPersonal = isPersonalTournament(activeTournament?.tournament)
  const menuItems = getMenuItems(t)
  const items = isPersonal ? menuItems.filter((item) => item.isAvailableInPersonal) : menuItems

  return (
    <View style={styles.grid}>
      {items.map((item) => (
        <TouchableOpacity
          key={item.id}
          style={[styles.card, isPersonal && styles.cardInline]}
          activeOpacity={0.75}
          onPress={() => router.push(item.href)}
        >
          <PrimaryGradient />
          <Ionicons name={item.icon} size={isPersonal ? 22 : 32} color={ContrastColors.onColorSoft} />
          <Text style={[styles.label, isPersonal && styles.labelInline]}>{item.label.toUpperCase()}</Text>
        </TouchableOpacity>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  card: {
    flex: 1,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: PrimaryColors.border,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    gap: 6,
  },
  cardInline: {
    flexDirection: 'row',
    paddingVertical: Spacing.sm,
    minHeight: 44,
    gap: Spacing.sm,
  },
  label: {
    fontFamily: Fonts.extraBold,
    fontSize: 9,
    letterSpacing: 0.3,
    color: ContrastColors.onColor,
    textAlign: 'center',
  },
  labelInline: {
    fontSize: 12,
  },
})
