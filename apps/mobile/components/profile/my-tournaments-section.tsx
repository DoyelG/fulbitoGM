import Feather from '@expo/vector-icons/Feather'
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons'
import type { MyTournament } from '@fulbito/types'
import { isPersonalTournament } from '@fulbito/utils'
import { Image } from 'expo-image'
import { Pressable, Text, View } from 'react-native'

import { RoleBadge } from '@/components/tournaments/role-badge'
import { useAppTheme } from '@/hooks/use-theme'

import { styles } from './my-tournaments-section.styles'
import { ProfileSection } from './profile-section'
import { useTranslation } from 'react-i18next'

type Props = {
  myTournaments: MyTournament[]
  activeTournamentId: string | null
  playerNameById: Map<string, string>
  unreadByTournament: Record<string, number>
  index: number
  onOpen: (item: MyTournament) => void
}

export function MyTournamentsSection({
  myTournaments,
  activeTournamentId,
  playerNameById,
  unreadByTournament,
  index,
  onOpen,
}: Props) {
  const { t } = useTranslation()
  const { colors } = useAppTheme()
  const sortedTournaments = [...myTournaments].sort(
    (a, b) => Number(isPersonalTournament(b.tournament)) - Number(isPersonalTournament(a.tournament)),
  )

  return (
    <ProfileSection icon="award" title={t('Mis torneos')} index={index}>
      {myTournaments.length === 0 ? (
        <Text style={[styles.empty, { color: colors.muted }]}>{t('Todavía no sos parte de ningún torneo.')}</Text>
      ) : (
        <View style={styles.list}>
          {sortedTournaments.map((item) => {
            const { tournament, membership } = item
            const isPersonal = isPersonalTournament(tournament)
            const isActive = tournament.id === activeTournamentId
            const playerName = membership.playerId ? playerNameById.get(membership.playerId) : null
            const unread = unreadByTournament[tournament.id] ?? 0
            const playerLabel = playerName ? t('Jugador: {{playerName}}', { playerName }) : t('Sin jugador vinculado')
            return (
              <Pressable
                key={tournament.id}
                onPress={() => onOpen(item)}
                accessibilityRole="button"
                accessibilityLabel={[
                  isActive ? t('{{tournamentName}}, activo', { tournamentName: tournament.name }) : tournament.name,
                  playerLabel,
                  unread > 0 ? t('{{count}} mensaje sin leer', { count: unread }) : null,
                ]
                  .filter(Boolean)
                  .join('. ')}
                accessibilityHint={isActive ? t('Abre el inicio del torneo') : t('Activa el torneo y abre su inicio')}
                style={({ pressed }) => [
                  styles.row,
                  { borderColor: colors.border },
                  isPersonal && { backgroundColor: colors.primarySoft },
                  pressed && styles.pressed,
                ]}
              >
                <View style={[styles.photo, { backgroundColor: colors.primarySoft }]}>
                  {isPersonal ? (
                    <Feather name="user" size={22} color={colors.primaryText} />
                  ) : tournament.photoUrl ? (
                    <Image
                      source={{ uri: tournament.photoUrl }}
                      contentFit="cover"
                      style={styles.photoImage}
                      accessible={false}
                    />
                  ) : (
                    <MaterialCommunityIcons name="trophy-outline" size={22} color={colors.primaryText} />
                  )}
                </View>
                <View style={styles.info}>
                  <View style={styles.titleRow}>
                    <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
                      {tournament.name}
                    </Text>
                    {isActive && (
                      <View style={[styles.activeBadge, { backgroundColor: colors.primary }]}>
                        <Text style={[styles.activeText, { color: colors.onPrimary }]}>
                          {t('Activo').toUpperCase()}
                        </Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.titleRow}>
                    {isPersonal ? (
                      <View style={[styles.personalBadge, { backgroundColor: colors.secondarySoft }]}>
                        <Text style={[styles.activeText, { color: colors.secondaryText }]}>{t('PERSONAL')}</Text>
                      </View>
                    ) : (
                      <RoleBadge role={membership.role} />
                    )}
                    {unread > 0 && (
                      <Text style={[styles.unread, { color: colors.secondaryText }]}>
                        {t('{{count}} mensaje sin leer', { count: unread })}
                      </Text>
                    )}
                  </View>
                  <Text style={[styles.player, { color: colors.muted }]} numberOfLines={1}>
                    {playerLabel}
                  </Text>
                </View>
                <Feather name="chevron-right" size={20} color={colors.muted} accessible={false} />
              </Pressable>
            )
          })}
        </View>
      )}
    </ProfileSection>
  )
}
