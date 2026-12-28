import Feather from '@expo/vector-icons/Feather'
import type { InvitationInput, InvitationRole, TournamentMember } from '@fulbito/types'
import { getAssignablePlayers, getInvitablePlayers, isTournamentAdminRole } from '@fulbito/utils'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useMemo, useState } from 'react'
import { ActivityIndicator, Alert, RefreshControl, ScrollView, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { ProfileButton } from '@/components/profile/profile-button'
import { ThemedView } from '@/components/themed-view'
import { AssignPlayerSheet } from '@/components/tournaments/assign-player-sheet'
import { ChangeRoleSheet } from '@/components/tournaments/change-role-sheet'
import { InvitationsSection } from '@/components/tournaments/invitations-section'
import { InviteMemberSheet } from '@/components/tournaments/invite-member-sheet'
import { MemberRow } from '@/components/tournaments/member-row'
import { styles } from '@/components/tournaments/members-screen.styles'
import EmptyState from '@/components/ui/empty-state/empty-state'
import { useFirebaseAuth } from '@/contexts/FirebaseAuthContext'
import { useTournaments } from '@/contexts/TournamentContext'
import { useTournamentMembersData } from '@/hooks/use-tournament-members-data'
import { useAppTheme } from '@/hooks/use-theme'
import { Trans, useTranslation } from 'react-i18next'

export default function MembersScreen() {
  const { t } = useTranslation()
  const { id } = useLocalSearchParams<{ id: string }>()
  const { myTournaments, status: tournamentsStatus } = useTournaments()
  const item = myTournaments.find(({ tournament }) => tournament.id === id) ?? null

  if (tournamentsStatus === 'loading') return null
  if (!item) {
    return (
      <ThemedView style={styles.safe}>
        <EmptyState
          icon="award"
          title={t('No encontramos este torneo')}
          description={t('Puede que lo hayan eliminado o que no seas miembro.')}
          action={{ label: t('Ver mis torneos'), href: '/tournaments' }}
        />
      </ThemedView>
    )
  }

  return <MembersContent key={item.tournament.id} tournamentId={item.tournament.id} />
}

function MembersContent({ tournamentId }: { tournamentId: string }) {
  const { t } = useTranslation()
  const router = useRouter()
  const { colors } = useAppTheme()
  const { user } = useFirebaseAuth()
  const { myTournaments, reload: reloadTournaments } = useTournaments()
  const item = myTournaments.find(({ tournament }) => tournament.id === tournamentId)
  const role = item?.membership.role ?? 'MEMBER'
  const canManage = isTournamentAdminRole(role)
  const data = useTournamentMembersData(tournamentId, canManage)
  const [assigning, setAssigning] = useState<TournamentMember | null>(null)
  const [changingRole, setChangingRole] = useState<TournamentMember | null>(null)
  const [isInviting, setIsInviting] = useState(false)
  const [invitedEmail, setInvitedEmail] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  const { members, players, invitations } = data
  const playerNameById = useMemo(() => new Map(players.map((player) => [player.id, player.name])), [players])
  const invitablePlayers = useMemo(() => getInvitablePlayers(players, members), [members, players])

  if (!user || !item) return null

  const isLoaded = data.status === 'loaded'

  const handleRefresh = async () => {
    setRefreshing(true)
    await data.reload()
    setRefreshing(false)
  }

  const handleAssign = async (playerId: string | null) => {
    if (!assigning) return
    await data.assignPlayer(assigning.uid, playerId)
    if (assigning.uid === user.uid) await reloadTournaments()
    setAssigning(null)
  }

  const handleChangeRole = async (nextRole: InvitationRole) => {
    if (!changingRole) return
    await data.changeRole(changingRole.uid, nextRole)
    setChangingRole(null)
  }

  const handleInvite = async (input: InvitationInput) => {
    await data.invite(input, user.uid)
    setIsInviting(false)
    setInvitedEmail(input.email.trim().toLowerCase())
  }

  const handleRemove = (member: TournamentMember) => {
    Alert.alert(
      t('Eliminar miembro'),
      t(
        '¿Seguro que querés eliminar a {{memberEmail}} del torneo? Va a perder el acceso, pero su jugador y sus estadísticas se mantienen.',
        { memberEmail: member.email },
      ),
      [
        { text: t('Cancelar'), style: 'cancel' },
        {
          text: t('Eliminar'),
          style: 'destructive',
          onPress: () => {
            data
              .remove(member.uid, user.uid)
              .catch(() => Alert.alert(t('Error'), t('No se pudo eliminar al miembro. Intentá de nuevo.')))
          },
        },
      ],
    )
  }

  return (
    <SafeAreaView style={styles.safe} edges={[]}>
      <ThemedView style={styles.safe}>
        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void handleRefresh()} />}
        >
          <View style={styles.topRow}>
            <TouchableOpacity
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/tournaments'))}
              accessibilityRole="button"
              accessibilityLabel={t('Volver a mis torneos')}
              style={styles.back}
            >
              <Feather name="arrow-left" size={18} color={colors.primaryText} accessible={false} />
              <Text style={[styles.backText, { color: colors.primaryText }]}>{t('Mis torneos')}</Text>
            </TouchableOpacity>
            {canManage && (
              <ProfileButton label={t('Agregar miembro')} onPress={() => setIsInviting(true)} disabled={!isLoaded} />
            )}
          </View>

          {invitedEmail && (
            <View style={[styles.notice, { backgroundColor: colors.primarySoft }]} accessibilityLiveRegion="polite">
              <Text style={[styles.noticeText, { color: colors.text }]}>
                <Trans
                  i18nKey="Invitamos a <strong>{{email}}</strong>. Va a aparecer en la lista cuando acepte la invitación."
                  values={{ email: invitedEmail }}
                  components={{ strong: <Text style={styles.noticeStrong} /> }}
                />
              </Text>
            </View>
          )}

          {data.status === 'loading' && (
            <ActivityIndicator
              color={colors.primaryText}
              accessibilityLabel={t('Cargando miembros')}
              style={styles.loading}
            />
          )}

          {data.status === 'error' && (
            <View style={[styles.notice, { backgroundColor: colors.dangerBg }]} accessibilityLiveRegion="polite">
              <Text style={[styles.noticeText, { color: colors.danger }]}>
                {t('No se pudieron cargar los miembros del torneo.')}
              </Text>
            </View>
          )}

          {isLoaded &&
            members.map((member) => (
              <MemberRow
                key={member.uid}
                member={member}
                currentUid={user.uid}
                currentRole={role}
                canManage={canManage}
                playerName={member.playerId ? (playerNameById.get(member.playerId) ?? null) : null}
                onAssignPlayer={setAssigning}
                onChangeRole={setChangingRole}
                onRemove={handleRemove}
              />
            ))}

          {isLoaded && canManage && (
            <InvitationsSection invitations={invitations} playerNameById={playerNameById} onRevoke={data.revoke} />
          )}
        </ScrollView>
      </ThemedView>

      {assigning && (
        <AssignPlayerSheet
          key={assigning.uid}
          title={t('Cambiar jugador')}
          description={t('Elegí el jugador de {{assigningEmail}} en este torneo.', { assigningEmail: assigning.email })}
          players={getAssignablePlayers(players, members, assigning)}
          currentPlayerId={assigning.playerId}
          onSubmit={handleAssign}
          onClose={() => setAssigning(null)}
        />
      )}
      {changingRole && (
        <ChangeRoleSheet
          key={changingRole.uid}
          member={changingRole}
          onSubmit={handleChangeRole}
          onClose={() => setChangingRole(null)}
        />
      )}
      {isInviting && (
        <InviteMemberSheet
          availablePlayers={invitablePlayers}
          onSubmit={handleInvite}
          onClose={() => setIsInviting(false)}
        />
      )}
    </SafeAreaView>
  )
}
