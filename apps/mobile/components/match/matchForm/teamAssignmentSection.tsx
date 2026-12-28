import type { Player } from '@fulbito/types'
import { useState } from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'

import PlayerSelector from '@/components/players/player-selector/player-selector'
import { useAppTheme } from '@/hooks/use-theme'

import { BottomSheet } from './bottomSheet'
import { FormLabel } from './formLabel'
import type { TeamStats } from './helpers'
import type { RecordingPlayer, TeamSide } from './types'
import { useTranslation } from 'react-i18next'

type Props = {
  playersPerTeam: number
  poolPlayers: Player[]
  teamA: RecordingPlayer[]
  teamB: RecordingPlayer[]
  pinnedA: Set<string>
  pinnedB: Set<string>
  goalkeeperIds: Set<string>
  stats: TeamStats
  onConfirmTeam: (side: TeamSide, players: RecordingPlayer[]) => void
  onRemoveFromTeam: (side: TeamSide, id: string) => void
}

export function TeamAssignmentSection({
  playersPerTeam,
  poolPlayers,
  teamA,
  teamB,
  pinnedA,
  pinnedB,
  goalkeeperIds,
  stats,
  onConfirmTeam,
  onRemoveFromTeam,
}: Props) {
  const { t } = useTranslation()
  const [selectingTeam, setSelectingTeam] = useState<TeamSide | null>(null)

  return (
    <>
      <FormLabel text={t('Equipos ({{playersPerTeam}} por equipo)', { playersPerTeam })} />
      <View style={styles.row}>
        <TeamColumn
          side="a"
          team={teamA}
          pinned={pinnedA}
          goalkeeperIds={goalkeeperIds}
          playersPerTeam={playersPerTeam}
          stats={{ skill: stats.skillA, phys: stats.physA, winPct: stats.winPctA }}
          onAdd={() => setSelectingTeam('a')}
          onRemove={(id) => onRemoveFromTeam('a', id)}
        />
        <TeamColumn
          side="b"
          team={teamB}
          pinned={pinnedB}
          goalkeeperIds={goalkeeperIds}
          playersPerTeam={playersPerTeam}
          stats={{ skill: stats.skillB, phys: stats.physB, winPct: stats.winPctB }}
          onAdd={() => setSelectingTeam('b')}
          onRemove={(id) => onRemoveFromTeam('b', id)}
        />
      </View>

      {selectingTeam !== null && (
        <TeamPickerModal
          side={selectingTeam}
          playersPerTeam={playersPerTeam}
          poolPlayers={poolPlayers}
          goalkeeperIds={goalkeeperIds}
          currentTeam={selectingTeam === 'a' ? teamA : teamB}
          otherTeam={selectingTeam === 'a' ? teamB : teamA}
          onClose={() => setSelectingTeam(null)}
          onConfirm={(players) => {
            onConfirmTeam(selectingTeam, players)
            setSelectingTeam(null)
          }}
        />
      )}
    </>
  )
}

function TeamColumn({
  side,
  team,
  pinned,
  goalkeeperIds,
  playersPerTeam,
  stats,
  onAdd,
  onRemove,
}: {
  side: TeamSide
  team: RecordingPlayer[]
  pinned: Set<string>
  goalkeeperIds: Set<string>
  playersPerTeam: number
  stats: { skill: number; phys: number; winPct: number }
  onAdd: () => void
  onRemove: (id: string) => void
}) {
  const { t } = useTranslation()
  const { colors, radii } = useAppTheme()
  const addColor = colors.primaryText
  const bg = side === 'a' ? colors.primarySubtle : colors.secondarySubtle
  const label = side === 'a' ? t('Equipo A') : t('Equipo B')

  return (
    <View style={[styles.col, { backgroundColor: bg, borderRadius: radii.sm }]}>
      <Text style={[styles.title, { color: colors.text }]}>
        {label} ({team.length}/{playersPerTeam})
      </Text>
      {team.map((player) => (
        <View key={player.id} style={[styles.playerRow, { borderColor: colors.border }]}>
          <Text style={[styles.playerName, { color: colors.text }]} numberOfLines={1}>
            {goalkeeperIds.has(player.id) ? '🧤 ' : ''}
            {player.name}
            {pinned.has(player.id) ? ' ⭐' : ''}
          </Text>
          <TouchableOpacity onPress={() => onRemove(player.id)}>
            <Text style={[styles.removeText, { color: colors.danger }]}>✕</Text>
          </TouchableOpacity>
        </View>
      ))}
      <TouchableOpacity onPress={onAdd} style={[styles.addBtn, { borderColor: addColor, borderRadius: radii.sm }]}>
        <Text style={[styles.addText, { color: addColor }]}>{t('+ Agregar')}</Text>
      </TouchableOpacity>
      {team.length > 0 && (
        <View style={[styles.statBox, { borderTopColor: colors.border }]}>
          <Text style={[styles.statText, { color: colors.muted }]}>🧠 {stats.skill.toFixed(1)}</Text>
          <Text style={[styles.statText, { color: colors.muted }]}>💪 {stats.phys.toFixed(1)}</Text>
          <Text style={[styles.statText, { color: colors.primaryText }]}>🏆 {stats.winPct}%</Text>
        </View>
      )}
    </View>
  )
}

function TeamPickerModal({
  side,
  playersPerTeam,
  poolPlayers,
  goalkeeperIds,
  currentTeam,
  otherTeam,
  onClose,
  onConfirm,
}: {
  side: TeamSide
  playersPerTeam: number
  poolPlayers: Player[]
  goalkeeperIds: Set<string>
  currentTeam: RecordingPlayer[]
  otherTeam: RecordingPlayer[]
  onClose: () => void
  onConfirm: (players: RecordingPlayer[]) => void
}) {
  const { t } = useTranslation()
  const [draft, setDraft] = useState<Set<string>>(new Set(currentTeam.map((p) => p.id)))

  const otherIds = new Set(otherTeam.map((p) => p.id))
  const available = poolPlayers.filter((p) => !otherIds.has(p.id))

  const confirm = () => {
    const selected = available
      .filter((player) => draft.has(player.id))
      .map((player) => ({ id: player.id, name: player.name }))
    onConfirm(selected)
  }

  return (
    <BottomSheet
      visible
      title={t('Equipo {{team}} ({{selectedCount}}/{{playersPerTeam}})', {
        team: side === 'a' ? 'A' : 'B',
        selectedCount: draft.size,
        playersPerTeam,
      })}
      onConfirm={confirm}
      onDismiss={onClose}
    >
      <PlayerSelector players={available} selectedIds={draft} onChange={setDraft} maxSelectedCount={playersPerTeam} />
    </BottomSheet>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  col: {
    flex: 1,
    padding: 8,
    minHeight: 80,
    gap: 4,
  },
  title: {
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 4,
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  playerName: {
    fontSize: 12,
    flex: 1,
    marginRight: 4,
  },
  removeText: {
    fontWeight: '700',
    fontSize: 14,
  },
  addText: {
    fontWeight: '600',
    fontSize: 13,
  },
  addBtn: {
    borderWidth: 1,
    borderStyle: 'dashed',
    paddingVertical: 6,
    alignItems: 'center',
    marginTop: 4,
  },
  statBox: {
    borderTopWidth: StyleSheet.hairlineWidth,
    marginTop: 6,
    paddingTop: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statText: {
    fontSize: 11,
    fontWeight: '600',
  },
})
