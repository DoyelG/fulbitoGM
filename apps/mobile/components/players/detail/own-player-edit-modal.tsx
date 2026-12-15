import { PLAYER_PHOTO_MAX_BYTES, updatePlayer, uploadPlayerPhoto } from '@fulbito/firebase'
import type { Player } from '@fulbito/types'
import { positionOptions } from '@fulbito/utils'
import { Image } from 'expo-image'
import { useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native'

import { useAppTheme } from '@/hooks/use-theme'
import { usePickPhoto } from '@/hooks/use-pick-photo'

import { styles } from './own-player-edit-modal.styles'

const PLACEHOLDER = require('@/assets/images/user-placeholder.png')

type Props = {
  player: Player
  visible: boolean
  onClose: () => void
  onSaved: () => Promise<void>
}

export function OwnPlayerEditModal({ player, visible, onClose, onSaved }: Props) {
  const { colors } = useAppTheme()
  const pickPhoto = usePickPhoto()
  const [name, setName] = useState(player.name)
  const [position, setPosition] = useState<string>(player.position)
  const [photoUri, setPhotoUri] = useState<string | null>(null)
  const [photoBlob, setPhotoBlob] = useState<Blob | null>(null)
  const [photoError, setPhotoError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const canSave = name.trim().length >= 2 && !saving

  const handlePickPhoto = async () => {
    const uri = await pickPhoto()
    if (!uri) return
    try {
      const blob = await (await fetch(uri)).blob()
      if (blob.size > PLAYER_PHOTO_MAX_BYTES) {
        setPhotoError('La foto puede pesar hasta 5 MB. Elegí una más liviana.')
        return
      }
      setPhotoUri(uri)
      setPhotoBlob(blob)
      setPhotoError(null)
    } catch {
      setPhotoError('No se pudo leer la foto. Probá de nuevo.')
    }
  }

  const resetAndClose = () => {
    setName(player.name)
    setPosition(player.position)
    setPhotoUri(null)
    setPhotoBlob(null)
    setPhotoError(null)
    onClose()
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const photoUrl = photoBlob ? await uploadPlayerPhoto(photoBlob, player.tournamentId, player.id) : undefined
      await updatePlayer(player.id, {
        name: name.trim(),
        position,
        ...(photoUrl ? { photoUrl } : {}),
      })
      await onSaved()
      setPhotoUri(null)
      setPhotoBlob(null)
      onClose()
    } catch (e) {
      Alert.alert('No se pudo guardar', e instanceof Error ? e.message : 'Intentá de nuevo más tarde.')
    } finally {
      setSaving(false)
    }
  }

  const displayedPhoto = photoUri ?? player.photoUrl

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={resetAndClose}>
      <KeyboardAvoidingView style={styles.backdrop} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[styles.sheet, { backgroundColor: colors.surface }]}>
          <Text style={[styles.title, { color: colors.text }]} accessibilityRole="header">
            Editar mi jugador
          </Text>

          <Pressable
            onPress={() => void handlePickPhoto()}
            style={[styles.photoButton, { backgroundColor: colors.chipBg, borderColor: colors.primarySoftStrong }]}
            accessibilityRole="button"
            accessibilityLabel="Cambiar foto"
          >
            <Image
              source={displayedPhoto ? { uri: displayedPhoto } : PLACEHOLDER}
              contentFit="cover"
              style={styles.photo}
              accessible={false}
            />
          </Pressable>
          <Text style={[styles.photoHint, { color: colors.muted }]}>Tocá la foto para cambiarla (hasta 5 MB)</Text>
          {photoError && (
            <Text style={[styles.photoError, { color: colors.danger }]} accessibilityLiveRegion="polite">
              {photoError}
            </Text>
          )}

          <Text style={[styles.label, { color: colors.muted }]}>Nombre</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            autoCorrect={false}
            placeholder="Tu nombre"
            placeholderTextColor={colors.muted}
            accessibilityLabel="Nombre"
            style={[
              styles.input,
              { borderColor: colors.border, color: colors.text, backgroundColor: colors.background },
            ]}
          />

          <Text style={[styles.label, { color: colors.muted }]}>Posición</Text>
          <View style={styles.chips}>
            {positionOptions.map((option) => {
              const active = position === option.value
              return (
                <Pressable
                  key={option.value}
                  onPress={() => setPosition(option.value)}
                  style={[
                    styles.chip,
                    {
                      borderColor: active ? colors.primary : colors.border,
                      backgroundColor: active ? colors.primary : colors.surface,
                    },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={option.label}
                  accessibilityState={{ selected: active }}
                >
                  <Text style={[styles.chipText, { color: active ? colors.onPrimary : colors.text }]}>
                    {option.label}
                  </Text>
                </Pressable>
              )
            })}
          </View>

          <View style={styles.actions}>
            <Pressable
              onPress={resetAndClose}
              disabled={saving}
              style={[styles.action, { backgroundColor: colors.primarySoft }]}
              accessibilityRole="button"
              accessibilityLabel="Cancelar"
              accessibilityState={{ disabled: saving }}
            >
              <Text style={[styles.actionText, { color: colors.primaryText }]}>Cancelar</Text>
            </Pressable>
            <Pressable
              onPress={() => void handleSave()}
              disabled={!canSave}
              style={[styles.action, { backgroundColor: colors.primary, opacity: canSave ? 1 : 0.5 }]}
              accessibilityRole="button"
              accessibilityLabel="Guardar cambios"
              accessibilityState={{ disabled: !canSave, busy: saving }}
            >
              {saving ? (
                <ActivityIndicator color={colors.onPrimary} />
              ) : (
                <Text style={[styles.actionText, { color: colors.onPrimary }]}>Guardar</Text>
              )}
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}
