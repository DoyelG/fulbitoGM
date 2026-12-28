import Feather from '@expo/vector-icons/Feather'
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons'
import type { Match, MyTournament } from '@fulbito/types'
import {
  formatMatchDate,
  formatMatchHour,
  isPersonalTournament,
  isTournamentAdminRole,
  parseMatchDate,
  worldCupProgress,
  type PersonalCardStats,
} from '@fulbito/utils'
import { Image } from 'expo-image'
import type { ComponentProps } from 'react'
import { Pressable, Text, TouchableOpacity, View } from 'react-native'

import { PrimaryGradient } from '@/components/primary-gradient'
import { useAppTheme } from '@/hooks/use-theme'

import { RoleBadge } from './role-badge'
import { styles } from './tournament-card.styles'
import { useTranslation } from 'react-i18next'

export type NextMatchSummary = Pick<Match, 'id' | 'date' | 'hasTime'>

type Props = {
  item: MyTournament
  active: boolean
  playerName: string | null
  nextMatch: NextMatchSummary | null
  unreadComments: number
  personalStats?: PersonalCardStats | null
  onOpen: (item: MyTournament) => void
  onActivate: (item: MyTournament) => void
  onOpenMatch: (item: MyTournament, matchId: string) => void
  onLinkPlayer: (item: MyTournament) => void
  onMembers: (item: MyTournament) => void
  onEdit: (item: MyTournament) => void
  onDelete: (item: MyTournament) => void
  onLeave: (item: MyTournament) => void
}

type CardActionProps = {
  icon: ComponentProps<typeof Feather>['name']
  label: string
  onPress: () => void
  tone?: 'default' | 'danger'
}

function formatNextMatch(match: NextMatchSummary): string {
  const { date, hour } = parseMatchDate(match)
  return hour === null ? formatMatchDate(date) : `${formatMatchDate(date)} · ${formatMatchHour(hour)}`
}

function PersonalStat({
  icon,
  text,
  muted = false,
}: {
  icon: ComponentProps<typeof Feather>['name']
  text: string
  muted?: boolean
}) {
  const { colors } = useAppTheme()
  return (
    <View style={[styles.stat, { backgroundColor: colors.chipBg, borderColor: colors.border }]} accessible>
      <Feather name={icon} size={16} color={colors.primaryText} accessible={false} />
      <Text style={[styles.statText, muted ? [styles.statMuted, { color: colors.muted }] : { color: colors.text }]}>
        {text}
      </Text>
    </View>
  )
}

function CardAction({ icon, label, onPress, tone = 'default' }: CardActionProps) {
  const { colors, isDark } = useAppTheme()
  const dangerColor = isDark ? colors.dangerIcon : colors.danger
  const color = tone === 'danger' ? dangerColor : colors.muted

  return (
    <TouchableOpacity onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={styles.action}>
      <Feather name={icon} size={18} color={color} accessible={false} />
    </TouchableOpacity>
  )
}

export function TournamentCard({
  item,
  active,
  playerName,
  nextMatch,
  unreadComments,
  personalStats = null,
  onOpen,
  onActivate,
  onOpenMatch,
  onLinkPlayer,
  onMembers,
  onEdit,
  onDelete,
  onLeave,
}: Props) {
  const { t } = useTranslation()
  const { colors, isDark, shadows } = useAppTheme()
  const { tournament, membership } = item
  const isPersonal = isPersonalTournament(tournament)
  const canEdit = isTournamentAdminRole(membership.role) && !isPersonal
  const isOwner = membership.role === 'OWNER'
  const memberCount = tournament.memberUids.length
  const hasPlayer = membership.playerId !== null
  const accentColor = colors.primaryText

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: active ? colors.primaryText : colors.border,
        },
        shadows.card(isDark) as object,
      ]}
    >
      <Pressable
        onPress={() => onOpen(item)}
        accessibilityRole="button"
        accessibilityLabel={
          unreadComments > 0
            ? t('{{actionLabel}}. {{unreadLabel}}', {
                actionLabel: active
                  ? t('Ir a {{tournamentName}}', { tournamentName: tournament.name })
                  : t('Activar {{tournamentName}}', { tournamentName: tournament.name }),
                unreadLabel: t('{{count}} mensaje sin leer', { count: unreadComments }),
              })
            : active
              ? t('Ir a {{tournamentName}}', { tournamentName: tournament.name })
              : t('Activar {{tournamentName}}', { tournamentName: tournament.name })
        }
        accessibilityState={{ selected: active }}
        accessibilityActions={
          active
            ? undefined
            : [{ name: 'activate', label: t('Activar {{tournamentName}}', { tournamentName: tournament.name }) }]
        }
        onAccessibilityAction={(event) => {
          if (event.nativeEvent.actionName === 'activate') onActivate(item)
        }}
        style={({ pressed }) => [styles.main, pressed && styles.pressed]}
      >
        <View style={[styles.photo, { backgroundColor: colors.primarySoft }]}>
          {tournament.photoUrl ? (
            <Image
              source={{ uri: tournament.photoUrl }}
              contentFit="cover"
              style={styles.photoImage}
              accessible={false}
            />
          ) : (
            <MaterialCommunityIcons name="trophy-outline" size={32} color={accentColor} accessible={false} />
          )}
        </View>
        <View style={styles.info}>
          <View style={styles.titleRow}>
            <Text style={[styles.name, { color: colors.text }]} numberOfLines={2}>
              {tournament.name}
            </Text>
            {active ? (
              <View style={styles.activeBadge}>
                <PrimaryGradient />
                <Text style={[styles.activeText, { color: colors.onPrimary }]}>{t('Activo').toUpperCase()}</Text>
              </View>
            ) : (
              <Pressable
                onPress={() => onActivate(item)}
                hitSlop={styles.activateHitSlop}
                accessibilityRole="button"
                accessibilityLabel={t('Activar {{tournamentName}}', { tournamentName: tournament.name })}
                style={({ pressed }) => [
                  styles.activateBadge,
                  { borderColor: colors.primaryText, backgroundColor: pressed ? colors.primarySoft : colors.surface },
                ]}
              >
                <Text style={[styles.activeText, { color: colors.primaryText }]}>{t('Activar').toUpperCase()}</Text>
              </Pressable>
            )}
          </View>
          {isPersonal ? (
            <View style={[styles.unreadChip, { backgroundColor: colors.secondarySoft }]}>
              <Text style={[styles.unreadText, { color: colors.secondaryText }]}>{t('Personal')}</Text>
            </View>
          ) : (
            <RoleBadge role={membership.role} />
          )}
          {unreadComments > 0 && (
            <View style={[styles.unreadChip, { backgroundColor: colors.secondarySoft }]}>
              <Feather name="message-circle" size={12} color={colors.secondaryText} accessible={false} />
              <Text style={[styles.unreadText, { color: colors.secondaryText }]}>
                {t('{{count}} mensaje sin leer', { count: unreadComments })}
              </Text>
            </View>
          )}
          {tournament.description && (
            <Text style={[styles.description, { color: colors.muted }]} numberOfLines={2}>
              {tournament.description}
            </Text>
          )}
        </View>
      </Pressable>

      <View style={styles.stats}>
        {!isPersonal && (
          <TouchableOpacity
            onPress={() => onMembers(item)}
            accessibilityRole="button"
            accessibilityLabel={t('{{membersLabel}}. Ver miembros', {
              membersLabel: t('{{count}} miembro', { count: memberCount }),
            })}
            style={[styles.stat, { backgroundColor: colors.chipBg, borderColor: colors.border }]}
          >
            <Feather name="users" size={16} color={accentColor} accessible={false} />
            <Text style={[styles.statText, { color: colors.text }]}>
              {t('{{count}} miembro', { count: memberCount })}
            </Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          onPress={() => onLinkPlayer(item)}
          disabled={hasPlayer}
          accessibilityRole="button"
          accessibilityLabel={
            hasPlayer
              ? t('Tu jugador: {{playerName}}', { playerName: playerName ?? '' })
              : t('Sin jugador asignado. Vincular jugador')
          }
          accessibilityState={{ disabled: hasPlayer }}
          style={[styles.stat, { backgroundColor: colors.chipBg, borderColor: colors.border }]}
        >
          <Feather name={hasPlayer ? 'user-check' : 'link'} size={16} color={accentColor} accessible={false} />
          <Text
            style={[styles.statText, hasPlayer ? { color: colors.text } : [styles.statMuted, { color: colors.muted }]]}
            numberOfLines={1}
          >
            {hasPlayer ? (playerName ?? t('Tu jugador')) : t('Sin asignar')}
          </Text>
        </TouchableOpacity>
        {isPersonal && (
          <>
            <PersonalStat
              icon="flag"
              muted={tournament.worldCupGoal == null}
              text={
                tournament.worldCupGoal != null && personalStats
                  ? t('Mundial: {{current}} de {{goal}}', {
                      current: worldCupProgress(personalStats.run, tournament.worldCupGoal).current,
                      goal: tournament.worldCupGoal,
                    })
                  : t('Mundial sin objetivo')
              }
            />
          </>
        )}
        {!isPersonal && (
          <TouchableOpacity
            onPress={() => nextMatch && onOpenMatch(item, nextMatch.id)}
            disabled={!nextMatch}
            accessibilityRole="button"
            accessibilityLabel={
              nextMatch
                ? t('Próximo partido: {{matchDate}}. Ver partido', { matchDate: formatNextMatch(nextMatch) })
                : t('Próximo partido sin definir')
            }
            accessibilityState={{ disabled: !nextMatch }}
            style={[styles.stat, { backgroundColor: colors.chipBg, borderColor: colors.border }]}
          >
            <Feather name="calendar" size={16} color={accentColor} accessible={false} />
            <Text
              style={[
                styles.statText,
                nextMatch ? { color: colors.text } : [styles.statMuted, { color: colors.muted }],
              ]}
              numberOfLines={1}
            >
              {nextMatch
                ? t('Próximo partido: {{matchDate}}', { matchDate: formatNextMatch(nextMatch) })
                : t('Próximo partido sin definir')}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={[styles.actions, { borderTopColor: colors.border }]}>
        {!isPersonal && (
          <CardAction
            icon="users"
            label={t('Ver miembros de {{tournamentName}}', { tournamentName: tournament.name })}
            onPress={() => onMembers(item)}
          />
        )}
        {canEdit && (
          <CardAction
            icon="edit-2"
            label={t('Editar {{tournamentName}}', { tournamentName: tournament.name })}
            onPress={() => onEdit(item)}
          />
        )}
        {isPersonal ? null : isOwner ? (
          <CardAction
            icon="trash-2"
            label={t('Eliminar {{tournamentName}}', { tournamentName: tournament.name })}
            onPress={() => onDelete(item)}
            tone="danger"
          />
        ) : (
          <CardAction
            icon="log-out"
            label={t('Abandonar {{tournamentName}}', { tournamentName: tournament.name })}
            onPress={() => onLeave(item)}
            tone="danger"
          />
        )}
      </View>
    </View>
  )
}
