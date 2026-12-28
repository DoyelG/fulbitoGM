import type { MatchPlayer } from '@fulbito/types'
import { oneDecimal, type TeamTotals } from '@fulbito/utils'
import { useRouter } from 'expo-router'
import { Pressable, Text, View } from 'react-native'

import { useAppTheme } from '@/hooks/use-theme'

import { styles } from './match-team-card.styles'
import type { TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'

export type TeamResult = 'win' | 'loss' | 'draw'

type Props = {
  title: string
  players: MatchPlayer[]
  isDraft: boolean
  result: TeamResult | null
  goalkeeperIds: Set<string>
  mvpId: string | null
  totals: TeamTotals
  winProbability: number
  tone: 'primary' | 'secondary'
}

type FooterStat = { icon: string; label: string; value: string }

function getResultLabels(t: TFunction): Record<TeamResult, string> {
  return { win: t('Ganó'), loss: t('Perdió'), draw: t('Empate') }
}

function footerStats(t: TFunction, { isDraft, players, totals, winProbability }: Props): FooterStat[] {
  if (isDraft) {
    return [
      { icon: '🧠', label: t('Total habilidad'), value: String(oneDecimal(totals.skill)) },
      { icon: '💪', label: t('Total físico'), value: String(oneDecimal(totals.physical)) },
      { icon: '🏆', label: t('Probabilidad de victoria'), value: `${winProbability}%` },
    ]
  }
  const goals = players.reduce((sum, player) => sum + player.goals, 0)
  const rated = players.filter((player) => player.performance > 0)
  const average = rated.length ? rated.reduce((sum, player) => sum + player.performance, 0) / rated.length : 0
  return [
    { icon: '⚽', label: t('Goles'), value: String(goals) },
    { icon: '⭐', label: t('Rendimiento promedio'), value: rated.length ? String(oneDecimal(average)) : '—' },
  ]
}

export function MatchTeamCard(props: Props) {
  const { t } = useTranslation()
  const resultLabels = getResultLabels(t)
  const { title, players, isDraft, result, goalkeeperIds, mvpId, tone } = props
  const { colors } = useAppTheme()
  const router = useRouter()
  const titleColor = tone === 'primary' ? colors.primaryText : colors.secondaryText
  const resultStyle =
    result === 'win'
      ? { backgroundColor: colors.primarySoft, color: colors.primaryText }
      : result === 'loss'
        ? { backgroundColor: colors.secondarySoft, color: colors.secondaryText }
        : { backgroundColor: colors.chipBg, color: colors.muted }

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.chipBorder }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: titleColor }]} accessibilityRole="header">
          {title}
        </Text>
        {result && (
          <Text style={[styles.result, resultStyle]} accessibilityLabel={`${title}: ${resultLabels[result]}`}>
            {resultLabels[result]}
          </Text>
        )}
      </View>

      {players.length === 0 ? (
        <Text style={[styles.empty, { color: colors.muted }]}>{t('Sin jugadores')}</Text>
      ) : (
        <View style={styles.list}>
          {players.map((player) => {
            const isGoalkeeper = goalkeeperIds.has(player.id)
            const isMvp = !isDraft && mvpId === player.id
            const label = [
              player.name,
              isGoalkeeper ? t('arquero') : null,
              isMvp ? 'MVP' : null,
              isDraft
                ? null
                : `${t('{{count}} gol', { count: player.goals })}, ${t('rendimiento {{performance}}', { performance: player.performance })}`,
            ]
              .filter(Boolean)
              .join(', ')
            return (
              <Pressable
                key={player.id}
                onPress={() => router.push(`/(tabs)/players/${player.id}`)}
                style={({ pressed }) => [
                  styles.row,
                  isDraft ? styles.rowCentered : null,
                  { backgroundColor: pressed ? colors.neutralFill : colors.chipBg },
                ]}
                accessibilityRole="link"
                accessibilityLabel={label}
                accessibilityHint={t('Abre el perfil del jugador')}
              >
                <Text
                  style={[styles.name, isDraft ? styles.nameCentered : null, { color: colors.text }]}
                  numberOfLines={1}
                >
                  {player.name}
                  {isGoalkeeper ? ' 🧤' : ''}
                  {isMvp ? ' 🏆' : ''}
                </Text>
                {!isDraft && (
                  <Text style={[styles.stats, { color: colors.muted }]}>
                    {player.goals} ⚽ {player.performance} ⭐
                  </Text>
                )}
              </Pressable>
            )
          })}
        </View>
      )}

      <View style={[styles.footer, { backgroundColor: colors.neutralFill }]}>
        {footerStats(t, props).map((stat) => (
          <Text
            key={stat.label}
            style={[styles.footerStat, { color: colors.text }]}
            accessibilityLabel={`${stat.label}: ${stat.value}`}
          >
            {stat.icon} {stat.value}
          </Text>
        ))}
      </View>
    </View>
  )
}
