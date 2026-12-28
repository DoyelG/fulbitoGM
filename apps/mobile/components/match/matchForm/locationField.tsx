import { useState } from 'react'
import { Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native'
import MaterialIcons from '@expo/vector-icons/MaterialIcons'

import type { Address, MatchLocation } from '@fulbito/types'
import { addressToMatchLocation } from '@fulbito/utils'
import { createAddress, updateAddress } from '@fulbito/firebase'
import { useAppTheme } from '@/hooks/use-theme'
import { useAddressesData } from '@/hooks/use-addresses-data'
import { useActiveTournamentId } from '@/contexts/TournamentContext'
import { useCanManageTournament } from '@/hooks/use-can-manage-tournament'

import { BottomSheet } from './bottomSheet'
import { FormLabel } from './formLabel'
import { fieldStyles, locationStyles, sheetStyles } from './sharedStyles'
import { PrimaryGradient } from '@/components/primary-gradient'
import { useTranslation } from 'react-i18next'

const EMPTY_FORM = { id: '', name: '', street: '' }

type SheetKind = 'closed' | 'list' | 'form' | 'delete'

type Props = {
  value: MatchLocation | null
  onChange: (value: MatchLocation | null) => void
}

export function LocationField({ value, onChange }: Props) {
  const { t } = useTranslation()
  const canManage = useCanManageTournament()
  const tournamentId = useActiveTournamentId()
  const { colors, radii } = useAppTheme()
  const { addresses: allAddresses, error, reload, deleteAddress } = useAddressesData()
  const addresses = allAddresses.filter((address) => address.name?.trim())

  const [sheet, setSheet] = useState<SheetKind>('closed')
  const [selected, setSelected] = useState<Address | null>(null)
  const [form, setForm] = useState(EMPTY_FORM)

  const switchLocationSheet = (kind: SheetKind, address: Address | null = null) => {
    setSelected(address)
    setForm(kind === 'form' && address ? { id: address.id, name: address.name, street: address.street } : EMPTY_FORM)
    setSheet(kind)
  }

  const handleSave = async () => {
    const name = form.name.trim()
    const street = form.street.trim()
    if (!name || !street) {
      switchLocationSheet('closed')
      return
    }
    try {
      if (form.id) {
        await updateAddress(form.id, { name, street })
        if (value?.addressId === form.id) onChange({ name, street, addressId: form.id })
      } else {
        if (!tournamentId) return
        const id = await createAddress(tournamentId, { name, street })
        onChange({ name, street, addressId: id })
      }
      switchLocationSheet('closed')
      await reload()
    } catch {
      Alert.alert(t('No se pudo guardar la cancha'), t('Revisá tu conexión e intentá de nuevo.'))
    }
  }

  const handleConfirmDelete = async () => {
    if (!selected) return
    const address = selected
    switchLocationSheet('list')
    try {
      await deleteAddress(address.id)
      if (value?.addressId === address.id) onChange(null)
    } catch {
      Alert.alert(t('No se pudo eliminar la cancha'), t('Revisá tu conexión e intentá de nuevo.'))
    }
  }

  return (
    <>
      <FormLabel text={t('Ubicación')} />
      <View style={locationStyles.pickerRow}>
        <TouchableOpacity
          onPress={() => switchLocationSheet('list')}
          style={[
            fieldStyles.inputBtn,
            locationStyles.pickerBtn,
            { borderColor: colors.border, borderRadius: radii.sm },
          ]}
        >
          <Text style={[fieldStyles.inputBtnText, { color: colors.text }]}>
            {value?.name ? value.name : t('Seleccionar cancha')}
          </Text>
        </TouchableOpacity>

        {canManage && (
          <TouchableOpacity
            onPress={() => switchLocationSheet('form')}
            style={[locationStyles.addBtn, { borderRadius: radii.sm }]}
            accessibilityRole="button"
            accessibilityLabel={t('Agregar cancha nueva')}
          >
            <PrimaryGradient />
            <Text style={locationStyles.addBtnText}>+</Text>
          </TouchableOpacity>
        )}
      </View>

      <BottomSheet
        visible={sheet === 'list'}
        title={t('Seleccionar cancha')}
        onConfirm={() => switchLocationSheet('closed')}
      >
        <ScrollView style={locationStyles.pickerScroll}>
          {addresses.map((address) => (
            <View
              key={address.id}
              style={[
                sheetStyles.option,
                locationStyles.optionRow,
                { borderBottomColor: colors.border },
                value?.addressId === address.id && { backgroundColor: colors.primarySoft },
              ]}
            >
              <TouchableOpacity
                style={locationStyles.optionTouch}
                onPress={() => {
                  onChange(addressToMatchLocation(address))
                  switchLocationSheet('closed')
                }}
                accessibilityRole="button"
                accessibilityLabel={t('Elegir {{addressName}}', { addressName: address.name })}
              >
                <Text style={[sheetStyles.optionText, { color: colors.text }]}>{address.name}</Text>
              </TouchableOpacity>

              {canManage && (
                <>
                  <TouchableOpacity
                    onPress={() => switchLocationSheet('form', address)}
                    hitSlop={12}
                    accessibilityRole="button"
                    accessibilityLabel={t('Editar {{addressName}}', { addressName: address.name })}
                  >
                    <MaterialIcons name="edit" size={18} color={colors.text} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => switchLocationSheet('delete', address)}
                    hitSlop={12}
                    accessibilityRole="button"
                    accessibilityLabel={t('Eliminar {{addressName}}', { addressName: address.name })}
                  >
                    <MaterialIcons name="delete" size={18} color={colors.danger} />
                  </TouchableOpacity>
                </>
              )}
            </View>
          ))}
          {addresses.length === 0 && (
            <Text style={[locationStyles.emptyText, { color: colors.muted }]}>
              {error ? t('No se pudieron cargar las canchas') : t('No se encontraron canchas')}
            </Text>
          )}
        </ScrollView>
      </BottomSheet>

      <BottomSheet
        visible={sheet === 'form'}
        title={form.id ? t('Editar cancha') : t('Agregar cancha nueva')}
        closeLabel={t('Guardar')}
        onDismiss={() => switchLocationSheet('closed')}
        onConfirm={handleSave}
      >
        <View style={locationStyles.formBody}>
          <FormLabel text={t('Nombre')} />
          <TextInput
            placeholder={t('Nombre de la cancha')}
            placeholderTextColor={colors.muted}
            onChangeText={(name) => setForm((current) => ({ ...current, name }))}
            value={form.name}
            style={[fieldStyles.textInput, { borderColor: colors.border, borderRadius: radii.sm, color: colors.text }]}
          />
          <FormLabel text={t('Dirección')} />
          <TextInput
            placeholder={t('Dirección de la cancha')}
            placeholderTextColor={colors.muted}
            onChangeText={(street) => setForm((current) => ({ ...current, street }))}
            value={form.street}
            style={[fieldStyles.textInput, { borderColor: colors.border, borderRadius: radii.sm, color: colors.text }]}
          />
        </View>
      </BottomSheet>

      <BottomSheet
        visible={sheet === 'delete'}
        title={t('Confirmar eliminación')}
        closeLabel={t('Cancelar')}
        onDismiss={() => switchLocationSheet('list')}
        onConfirm={() => switchLocationSheet('list')}
      >
        <View style={locationStyles.deleteBody}>
          <Text style={[locationStyles.deleteText, { color: colors.text }]}>
            {t('¿Estás seguro de que querés eliminar "{{name}}"? Los partidos ya guardados no se modifican.', {
              name: selected?.name,
            })}
          </Text>
          <TouchableOpacity
            onPress={handleConfirmDelete}
            style={locationStyles.deleteBtn}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={t('Eliminar')}
          >
            <Text style={[locationStyles.deleteBtnText, { color: colors.danger }]}>{t('Eliminar')}</Text>
          </TouchableOpacity>
        </View>
      </BottomSheet>
    </>
  )
}
