import type { Match, Player } from '@fulbito/types'
import { formatLongMatchDate, formatMatchDate, getMatchMvpName, parseMatchDate } from '@fulbito/utils'
import type { TFunction } from 'i18next'
import { useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Pressable, Text, View } from 'react-native'

import { MatchPitch } from '@/components/pitch/match-pitch'
import { PitchCard } from '@/components/pitch/pitch-card'
import { UserAvatar } from '@/components/user-avatar'
import { useDateLocale } from '@/hooks/use-date-locale'
import { useAppTheme } from '@/hooks/use-theme'

import { styles } from './home-last-match-card.styles'

type Props = { match: Match; players: Player[]; matches: Match[] }

const BADGE_AVATAR = 24

function getResultLabel(t: TFunction, teamAScore: number, teamBScore: number): string {
  if (teamAScore === teamBScore)
    return t('Empate {{firstScore}} a {{secondScore}}', { firstScore: teamAScore, secondScore: teamBScore })
  const isTeamAWinner = teamAScore > teamBScore
  return t('Ganó {{team}} {{winnerScore}} a {{loserScore}}', {
    team: isTeamAWinner ? t('Equipo A') : t('Equipo B'),
    winnerScore: isTeamAWinner ? teamAScore : teamBScore,
    loserScore: isTeamAWinner ? teamBScore : teamAScore,
  })
}

export function HomeLastMatchCard({ match, players, matches }: Props) {
  const router = useRouter()
  const { t } = useTranslation()
  const dateLocale = useDateLocale()
  const { colors } = useAppTheme()
  const { teamAScore: a, teamBScore: b } = match
  const date = formatMatchDate(parseMatchDate(match).date)
  const longDate = formatLongMatchDate(match.date, dateLocale)
  const mvpName = getMatchMvpName(match)
  const mvpPlayer = match.mvpId ? players.find((player) => player.id === match.mvpId) : undefined
  const shirtsPlayer = match.shirtsResponsibleId
    ? players.find((player) => player.id === match.shirtsResponsibleId)
    : undefined

  return (
    <PitchCard>
      <View style={styles.heading}>
        <Text style={styles.kicker} accessibilityRole="header">
          {t('Último partido').toUpperCase()}
        </Text>
        <Text style={styles.longDate}>{longDate.charAt(0).toUpperCase() + longDate.slice(1)}</Text>
      </View>
      <View style={styles.scoreRow} accessible accessibilityLabel={getResultLabel(t, a, b)}>
        <Text style={[styles.team, a > b && styles.winner]} numberOfLines={1}>
          {t('Equipo A')}
        </Text>
        <Text style={styles.score}>
          {a}
          <Text style={styles.scoreSeparator}>{' : '}</Text>
          {b}
        </Text>
        <Text style={[styles.team, b > a && styles.winner]} numberOfLines={1}>
          {t('Equipo B')}
        </Text>
      </View>

      <MatchPitch
        teamA={match.teamA}
        teamB={match.teamB}
        players={players}
        matches={matches}
        mvpId={match.mvpId}
        goalkeeperIds={match.goalkeeperIds}
      />

      {(mvpName || shirtsPlayer) && (
        <View style={styles.badges}>
          {mvpName && (
            <View style={styles.badge} accessible accessibilityLabel={t('MVP: {{mvpName}}', { mvpName })}>
              <UserAvatar imageUrl={mvpPlayer?.photoUrl} size={BADGE_AVATAR} />
              <Text style={styles.badgeText} numberOfLines={1}>
                ⭐ {t('MVP {{mvpName}}', { mvpName })}
              </Text>
            </View>
          )}
          {shirtsPlayer && (
            <View
              style={styles.badge}
              accessible
              accessibilityLabel={t('Utilero: {{shirtsName}}', { shirtsName: shirtsPlayer.name })}
            >
              <UserAvatar imageUrl={shirtsPlayer.photoUrl} size={BADGE_AVATAR} />
              <Text style={styles.badgeText} numberOfLines={1}>
                👕 {t('Utilero: {{shirtsName}}', { shirtsName: shirtsPlayer.name })}
              </Text>
            </View>
          )}
        </View>
      )}

      <Pressable
        style={[styles.cta, { backgroundColor: colors.secondary }]}
        onPress={() => router.push({ pathname: '/(tabs)/history/[id]', params: { id: match.id } })}
        accessibilityRole="button"
        accessibilityLabel={t('Ver partido del {{date}}', { date })}
      >
        <Text style={styles.ctaText}>{t('Ver partido')}</Text>
      </Pressable>
    </PitchCard>
  )
}
