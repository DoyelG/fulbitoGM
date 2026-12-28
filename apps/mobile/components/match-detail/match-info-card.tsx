import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons'
import type { Match, Player } from '@fulbito/types'
import { formatLongMatchDate, formatMatchClock, matchLocationMapsUrl, parseMatchDate } from '@fulbito/utils'
import type { ComponentProps, ReactNode } from 'react'
import { Linking, Pressable, Text, View } from 'react-native'

import { useDateLocale } from '@/hooks/use-date-locale'
import { useAppTheme } from '@/hooks/use-theme'

import { styles } from './match-info-card.styles'
import { useTranslation } from 'react-i18next'

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name']

type Props = {
  match: Match
  playerById: Map<string, Player>
}

function InfoRow({
  icon,
  label,
  children,
  first,
}: {
  icon: IconName
  label: string
  children: ReactNode
  first?: boolean
}) {
  const { colors } = useAppTheme()
  return (
    <View style={[styles.row, first ? null : { borderTopColor: colors.chipBorder, borderTopWidth: 1 }]}>
      <MaterialCommunityIcons name={icon} size={20} color={colors.muted} accessible={false} />
      <View style={styles.rowBody}>
        <Text style={[styles.label, { color: colors.muted }]}>{label}</Text>
        {children}
      </View>
    </View>
  )
}

export function MatchInfoCard({ match, playerById }: Props) {
  const { t } = useTranslation()
  const dateLocale = useDateLocale()
  const { colors } = useAppTheme()
  const { date, hour } = parseMatchDate(match)
  const longDate = formatLongMatchDate(date, dateLocale)
  const playersCount = match.teamA.length + match.teamB.length
  const shirtsName = match.shirtsResponsibleId ? playerById.get(match.shirtsResponsibleId)?.name : undefined
  const valueStyle = [styles.value, { color: colors.text }]
  const emptyStyle = [styles.emptyValue, { color: colors.muted }]
  const location = match.location

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <InfoRow icon="calendar-blank-outline" label={t('Fecha')} first>
        <Text style={valueStyle}>{longDate.charAt(0).toUpperCase() + longDate.slice(1)}</Text>
      </InfoRow>
      <InfoRow icon="clock-outline" label={t('Hora')}>
        {hour !== null ? (
          <Text style={valueStyle}>{formatMatchClock(hour)}</Text>
        ) : (
          <Text style={emptyStyle}>{t('Sin horario')}</Text>
        )}
      </InfoRow>
      <InfoRow icon="map-marker-outline" label={t('Cancha')}>
        {location ? (
          <Pressable
            onPress={() => Linking.openURL(matchLocationMapsUrl(location))}
            hitSlop={{ top: 8, bottom: 8 }}
            accessibilityRole="link"
            accessibilityLabel={t('Cancha: {{name}}, {{street}}', { name: location.name, street: location.street })}
            accessibilityHint={t('Abre la cancha en el mapa')}
          >
            <Text style={[styles.value, styles.link, { color: colors.primaryText }]}>{location.name}</Text>
            {location.street ? <Text style={[styles.street, { color: colors.muted }]}>{location.street}</Text> : null}
          </Pressable>
        ) : (
          <Text style={emptyStyle}>{t('Sin cancha')}</Text>
        )}
      </InfoRow>
      <InfoRow icon="account-group-outline" label={t('Modalidad')}>
        <Text style={valueStyle}>
          {match.type} · {t('{{count}} jugador', { count: playersCount })}
        </Text>
      </InfoRow>
      <InfoRow icon="tshirt-crew" label={t('Lava las remeras')}>
        {shirtsName ? <Text style={valueStyle}>{shirtsName}</Text> : <Text style={emptyStyle}>{t('Sin asignar')}</Text>}
      </InfoRow>
      {match.description ? (
        <Text style={[styles.description, { backgroundColor: colors.chipBg, color: colors.textSecondary }]}>
          {match.description}
        </Text>
      ) : null}
    </View>
  )
}
