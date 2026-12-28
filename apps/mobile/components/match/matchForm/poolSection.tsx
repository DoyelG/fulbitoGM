import type { Player } from '@fulbito/types'
import { useState } from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'

import PlayerSelector from '@/components/players/player-selector/player-selector'
import { useAppTheme } from '@/hooks/use-theme'

import { BottomSheet } from './bottomSheet'
import { FormLabel } from './formLabel'
import { useTranslation } from 'react-i18next'

type Props = {
  players: Player[]
  poolPlayers: Player[]
  poolIds: Set<string>
  maxSize: number
  onConfirm: (ids: Set<string>) => void
}

export function PoolSection({ players, poolPlayers, poolIds, maxSize, onConfirm }: Props) {
  const { t } = useTranslation()
  const { colors, radii } = useAppTheme()
  const [open, setOpen] = useState(false)
  const [draftIds, setDraftIds] = useState<Set<string>>(new Set())

  const openModal = () => {
    setDraftIds(new Set(poolIds))
    setOpen(true)
  }

  const confirm = () => {
    onConfirm(new Set(draftIds))
    setOpen(false)
  }

  return (
    <>
      <FormLabel text={t('Jugadores ({{poolIdsSize}})', { poolIdsSize: poolIds.size })} />
      <TouchableOpacity
        onPress={openModal}
        style={[
          styles.box,
          { borderColor: poolIds.size > 0 ? colors.primaryText : colors.border, borderRadius: radii.sm },
        ]}
      >
        {poolIds.size === 0 ? (
          <Text style={[styles.placeholder, { color: colors.muted }]}>{t('Tocá para seleccionar jugadores...')}</Text>
        ) : (
          <View style={styles.chipsWrap}>
            {poolPlayers.map((player) => (
              <View
                key={player.id}
                style={[styles.chip, { backgroundColor: colors.primarySoft, borderRadius: radii.pill }]}
              >
                <Text style={[styles.chipText, { color: colors.primaryText }]}>{player.name}</Text>
              </View>
            ))}
          </View>
        )}
      </TouchableOpacity>

      <BottomSheet
        visible={open}
        title={t('Jugadores ({{draftIdsSize}}/{{maxSize}})', { draftIdsSize: draftIds.size, maxSize })}
        onConfirm={confirm}
        onDismiss={() => setOpen(false)}
      >
        <PlayerSelector
          players={players}
          selectedIds={draftIds}
          onChange={setDraftIds}
          hidePlayerCondition={(player) => !!player.inactive}
          maxSelectedCount={maxSize}
        />
      </BottomSheet>
    </>
  )
}

const styles = StyleSheet.create({
  box: {
    borderWidth: 1,
    borderStyle: 'dashed',
    padding: 12,
    minHeight: 52,
    justifyContent: 'center',
  },
  placeholder: {
    fontSize: 14,
    textAlign: 'center',
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
  },
})
