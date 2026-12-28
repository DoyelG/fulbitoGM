import type { Player } from '@fulbito/types'
import { useState } from 'react'
import { ScrollView, Text, TouchableOpacity, View } from 'react-native'

import { useAppTheme } from '@/hooks/use-theme'

import { BottomSheet } from './bottomSheet'
import { FormLabel } from './formLabel'
import { fieldStyles, sheetStyles } from './sharedStyles'
import type { RecordingPlayer } from './types'
import { PrimaryGradient } from '@/components/primary-gradient'
import { useTranslation } from 'react-i18next'

type Props = {
  players: Player[]
  shirtsResponsibleId: string | null
  onChange: (id: string | null) => void
  teamPlayers: RecordingPlayer[]
  playedBefore: Set<string>
  dutiesById: Map<string, number>
}

export function ShirtsSection({
  players,
  shirtsResponsibleId,
  onChange,
  teamPlayers,
  playedBefore,
  dutiesById,
}: Props) {
  const { t } = useTranslation()
  const { colors, radii } = useAppTheme()
  const [open, setOpen] = useState(false)

  const responsibleName = shirtsResponsibleId
    ? (players.find((p) => p.id === shirtsResponsibleId)?.name ?? t('Seleccionar'))
    : t('Seleccionar jugador')

  const eligible = teamPlayers.some((p) => playedBefore.has(p.id))
  const options = [
    { id: '', name: t('Sin seleccionar'), disabled: false, duties: 0 },
    ...teamPlayers.map((p) => {
      const duties = dutiesById.get(p.id) ?? 0
      const isNew = eligible && !playedBefore.has(p.id)
      return {
        id: p.id,
        name: isNew
          ? t('{{playerName}} (#{{duties}}) — nuevo', { playerName: p.name, duties })
          : `${p.name} (#${duties})`,
        disabled: isNew,
        duties,
      }
    }),
  ]

  const pickRandom = () => {
    const candidates = options.filter((o) => o.id !== '' && !o.disabled)
    if (candidates.length === 0) return
    const minDuties = Math.min(...candidates.map((c) => (c as { duties: number }).duties))
    const pool = candidates.filter((c) => (c as { duties: number }).duties === minDuties)
    const picked = pool[Math.floor(Math.random() * pool.length)]
    onChange(picked.id)
  }

  return (
    <>
      <FormLabel text={t('Encargado de camisetas')} />
      <View style={fieldStyles.row}>
        <TouchableOpacity
          onPress={() => setOpen(true)}
          style={[fieldStyles.inputBtn, { borderColor: colors.border, borderRadius: radii.sm, flex: 1 }]}
        >
          <Text style={[fieldStyles.inputBtnText, { color: colors.text }]}>{responsibleName}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={pickRandom} style={[fieldStyles.randomBtn, { borderRadius: radii.sm }]}>
          <PrimaryGradient />
          <Text style={fieldStyles.randomIcon}>✦</Text>
        </TouchableOpacity>
      </View>

      <BottomSheet
        visible={open}
        title={t('Encargado de camisetas')}
        closeLabel={t('Cerrar')}
        onConfirm={() => setOpen(false)}
      >
        <ScrollView style={sheetStyles.scroll}>
          {options.map((opt) => (
            <TouchableOpacity
              key={opt.id}
              disabled={opt.disabled}
              onPress={() => {
                onChange(opt.id || null)
                setOpen(false)
              }}
              style={[
                sheetStyles.option,
                { borderBottomColor: colors.border },
                shirtsResponsibleId === opt.id && { backgroundColor: colors.primarySoft },
              ]}
            >
              <Text style={[sheetStyles.optionText, { color: opt.disabled ? colors.muted : colors.text }]}>
                {opt.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </BottomSheet>
    </>
  )
}
