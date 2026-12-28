import MaterialIcons from '@expo/vector-icons/MaterialIcons'
import { Pressable, Text, View, type ViewStyle } from 'react-native'

import { PitchColors } from '@/constants/theme'

import { styles } from './pitch-player-card.styles'
import { useTranslation } from 'react-i18next'

export type PitchPlayerCardData = {
  name: string
  position?: string
  teamLabel: string
  isMvp: boolean
  tournament?: { matches: number; goals: number; mvps: number }
  match?: { goals: number; performance: number }
}

type Props = {
  data: PitchPlayerCardData
  placement: Pick<ViewStyle, 'left' | 'top' | 'bottom' | 'width'>
  onOpenProfile: () => void
  onClose: () => void
}

export function PitchPlayerCard({ data, placement, onOpenProfile, onClose }: Props) {
  const { t } = useTranslation()
  const subtitle = [data.position, data.teamLabel, data.isMvp ? t('MVP del partido') : null].filter(Boolean).join(' · ')
  return (
    <>
      <Pressable
        style={styles.backdrop}
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel={t('Cerrar datos del jugador')}
      />
      <View style={[styles.card, placement]} accessibilityViewIsModal accessibilityLiveRegion="polite">
        <View style={styles.header}>
          <Text style={styles.name} accessibilityRole="header">
            {data.name}
          </Text>
          <Pressable
            onPress={onOpenProfile}
            style={({ pressed }) => [styles.profileBtn, pressed && styles.profileBtnPressed]}
            accessibilityRole="link"
            accessibilityLabel={t('Ver ficha de {{dataName}}', { dataName: data.name })}
          >
            <MaterialIcons name="north-east" size={18} color={PitchColors.cardLabel} />
          </Pressable>
        </View>
        <Text style={styles.subtitle}>{subtitle}</Text>
        {data.tournament && (
          <>
            <Text style={styles.label}>{t('En el torneo')}</Text>
            <Text style={styles.value}>
              {t('{{count}} partido', { count: data.tournament.matches })} ·{' '}
              {t('{{count}} gol', { count: data.tournament.goals })} · {data.tournament.mvps} MVP
            </Text>
          </>
        )}
        {data.match && (
          <>
            <View style={styles.divider} />
            <Text style={styles.label}>{t('Este partido')}</Text>
            <Text style={styles.value}>
              ⚽ {data.match.goals === 0 ? t('sin goles') : t('{{count}} gol', { count: data.match.goals })} · ⭐{' '}
              {t('{{performance}} de rendimiento', { performance: data.match.performance })}
            </Text>
          </>
        )}
      </View>
    </>
  )
}
