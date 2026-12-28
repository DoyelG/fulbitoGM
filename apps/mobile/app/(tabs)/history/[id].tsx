import MaterialIcons from '@expo/vector-icons/MaterialIcons'
import {
  buildMentionCandidates,
  isPersonalTournament,
  isTournamentAdminRole,
  teamSkillAverages,
  teamTotals,
  winProbabilityA,
} from '@fulbito/utils'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useMemo, useState } from 'react'
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { styles } from '@/components/match-detail/match-detail-screen.styles'
import { MatchHero } from '@/components/match-detail/match-hero'
import { MatchHighlightsCard } from '@/components/match-detail/match-highlights-card'
import { MatchInfoCard } from '@/components/match-detail/match-info-card'
import { MatchPitchSection } from '@/components/match-detail/match-pitch-section'
import { MatchStatsCard } from '@/components/match-detail/match-stats-card'
import { MatchTeamCard, type TeamResult } from '@/components/match-detail/match-team-card'
import { TournamentCommentsCard } from '@/components/match-detail/tournament-comments-card'
import { PlayerClipsSection } from '@/components/players/detail/player-clips-section'
import { PrimaryGradient } from '@/components/primary-gradient'
import { useFirebaseAuth } from '@/contexts/FirebaseAuthContext'
import { useMyPlayerId, useTournaments } from '@/contexts/TournamentContext'
import { useUnreadComments } from '@/contexts/UnreadCommentsContext'
import { useCanManageTournament } from '@/hooks/use-can-manage-tournament'
import { useCommentsUnreadSince } from '@/hooks/use-comments-unread-since'
import { useMatchesData } from '@/hooks/use-matches-data'
import { useAppTheme } from '@/hooks/use-theme'
import { useTournamentComments } from '@/hooks/use-tournament-comments'
import { useTournamentMembers } from '@/hooks/use-tournament-members'
import { useTranslation } from 'react-i18next'

function teamResult(own: number, rival: number): TeamResult {
  if (own === rival) return 'draw'
  return own > rival ? 'win' : 'loss'
}

function SectionTitle({ title }: { title: string }) {
  const { colors } = useAppTheme()
  return (
    <Text style={[styles.sectionTitle, { color: colors.text }]} accessibilityRole="header">
      {title.toUpperCase()}
    </Text>
  )
}

export default function MatchDetailScreen() {
  const { t } = useTranslation()
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const { colors } = useAppTheme()
  const { user } = useFirebaseAuth()
  const { activeTournament } = useTournaments()
  const myPlayerId = useMyPlayerId()
  const canManage = useCanManageTournament()
  const { matches, players, loading, error, refreshing, refresh, reload, updateMatchPositions } = useMatchesData()
  const [isDraggingOnPitch, setIsDraggingOnPitch] = useState(false)
  const tournamentId = activeTournament?.tournament.id ?? null
  const isPersonal = isPersonalTournament(activeTournament?.tournament)
  const comments = useTournamentComments(tournamentId)
  const { markSeen: markCommentsSeen } = useUnreadComments()
  const commentsUnreadSince = useCommentsUnreadSince(activeTournament, comments.status === 'loaded')
  const members = useTournamentMembers(tournamentId)

  const match = matches.find((row) => row.id === id) ?? null
  const playerById = useMemo(() => new Map(players.map((player) => [player.id, player])), [players])
  const photoByUid = useMemo(() => {
    const photos = new Map<string, string>()
    for (const member of members) {
      const photoUrl = member.playerId ? playerById.get(member.playerId)?.photoUrl : null
      if (photoUrl) photos.set(member.uid, photoUrl)
    }
    return photos
  }, [members, playerById])
  const mentionCandidates = useMemo(() => buildMentionCandidates(players, members), [players, members])

  const goBack = () =>
    router.canGoBack() ? router.back() : router.replace(isPersonal ? '/(tabs)/home' : '/(tabs)/history')

  if (!match) {
    return (
      <SafeAreaView style={[styles.safe, styles.centered, { backgroundColor: colors.background }]} edges={[]}>
        {loading ? (
          <ActivityIndicator color={colors.primaryText} accessibilityLabel={t('Cargando partido')} />
        ) : (
          <>
            <Text style={[styles.message, { color: colors.text }]}>
              {error ? t('No se pudo cargar el partido.') : t('No encontramos este partido.')}
            </Text>
            <Pressable
              onPress={error ? () => void reload() : goBack}
              style={styles.retryBtn}
              accessibilityRole="button"
            >
              <PrimaryGradient />
              <Text style={styles.retryText}>{error ? t('Reintentar') : t('Volver')}</Text>
            </Pressable>
          </>
        )}
      </SafeAreaView>
    )
  }

  const isDraft = match.status === 'draft'
  const goalkeeperIds = new Set(match.goalkeeperIds ?? [])
  const totalsA = teamTotals(match.teamA, playerById)
  const totalsB = teamTotals(match.teamB, playerById)
  const probabilityA = winProbabilityA(totalsA, totalsB)
  const isParticipant = [...match.teamA, ...match.teamB].some((player) => player.id === myPlayerId)
  const shared = { isDraft, goalkeeperIds, mvpId: match.mvpId ?? null }
  const membership = activeTournament?.membership
  const linkedName = membership?.playerId ? playerById.get(membership.playerId)?.name : undefined
  const authorName = linkedName || (user?.email ?? '').split('@')[0]

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={[]}>
      <KeyboardAvoidingView style={styles.safe} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scroll}
          scrollEnabled={!isDraggingOnPitch}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => void refresh()} tintColor={colors.primaryText} />
          }
        >
          <View style={styles.topBar}>
            <Pressable
              onPress={goBack}
              style={[styles.iconBtn, { backgroundColor: colors.primarySoft }]}
              accessibilityRole="button"
              accessibilityLabel={t('Volver al historial')}
            >
              <MaterialIcons name="arrow-back" size={20} color={colors.primaryText} />
            </Pressable>
            {canManage && (
              <Pressable
                onPress={() => router.push({ pathname: '/(tabs)/history/edit/[id]', params: { id: match.id } })}
                style={[styles.actionBtn, isDraft ? null : styles.iconBtn]}
                accessibilityRole="button"
                accessibilityLabel={isDraft ? t('Completar resultado') : t('Editar partido')}
              >
                <PrimaryGradient />
                <MaterialIcons name={isDraft ? 'check-circle-outline' : 'edit'} size={20} color={colors.onPrimary} />
                {isDraft && <Text style={styles.actionText}>{t('Completar resultado')}</Text>}
              </Pressable>
            )}
          </View>

          <MatchHero match={match} />

          <SectionTitle title={t('Datos del partido')} />
          <MatchInfoCard match={match} playerById={playerById} />

          {!isPersonal && (
            <MatchPitchSection
              match={match}
              players={players}
              matches={matches}
              editable={canManage}
              onSave={(positions) => updateMatchPositions(match.id, positions)}
              onDraggingChange={setIsDraggingOnPitch}
            />
          )}

          {!isPersonal && (
            <>
              <SectionTitle title={t('Estadísticas')} />
              <MatchStatsCard
                teamA={{ skills: teamSkillAverages(match.teamA, playerById), winProbability: probabilityA }}
                teamB={{ skills: teamSkillAverages(match.teamB, playerById), winProbability: 100 - probabilityA }}
              />
            </>
          )}

          {isPersonal && (
            <>
              <SectionTitle title={t('Equipos')} />
              <View style={styles.teams}>
                <MatchTeamCard
                  {...shared}
                  title={t('Equipo A')}
                  players={match.teamA}
                  result={isDraft ? null : teamResult(match.teamAScore, match.teamBScore)}
                  totals={totalsA}
                  winProbability={probabilityA}
                  tone="primary"
                />
              </View>
            </>
          )}

          <SectionTitle title={t('Clips')} />
          <PlayerClipsSection matchId={match.id} matches={matches} canUpload={canManage || isParticipant} />

          {!isDraft && (
            <>
              <SectionTitle title={t('Destacados')} />
              <MatchHighlightsCard match={match} />
            </>
          )}

          {user && !isPersonal && (
            <>
              <SectionTitle title={t('Comentarios')} />
              <TournamentCommentsCard
                state={comments}
                photoByUid={photoByUid}
                mentionCandidates={mentionCandidates}
                canModerate={isTournamentAdminRole(membership?.role)}
                unreadSince={commentsUnreadSince}
                currentUid={user.uid}
                onSubmit={async (text) => {
                  await comments.addComment(text, { uid: user.uid, name: authorName })
                  if (tournamentId) markCommentsSeen(tournamentId)
                }}
              />
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}
