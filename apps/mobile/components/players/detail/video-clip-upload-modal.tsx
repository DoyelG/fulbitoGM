import * as ImagePicker from 'expo-image-picker'
import type { Match, VideoClipCategory } from '@fulbito/types'
import { VIDEO_CLIP_CATEGORIES } from '@fulbito/types'
import { useMemo, useState } from 'react'
import { Alert, Modal, Pressable, ScrollView, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import MaterialIcons from '@expo/vector-icons/MaterialIcons'

import { ThemedText } from '@/components/themed-text'
import { useDateLocale } from '@/hooks/use-date-locale'
import { useAppTheme } from '@/hooks/use-theme'
import { styles } from './video-clip-upload-modal.styles'
import { PrimaryGradient } from '@/components/primary-gradient'
import { useTranslation } from 'react-i18next'

type UploadData = {
  matchId: string
  playerIds: string[]
  category: VideoClipCategory
  title?: string
}

type Props = {
  visible: boolean
  matches: Match[]
  currentPlayerId?: string
  lockedMatchId?: string
  onSubmit: (data: UploadData, fileUri: string) => Promise<void>
  onClose: () => void
}

export function VideoClipUploadModal({ visible, matches, currentPlayerId, lockedMatchId, onSubmit, onClose }: Props) {
  const { t } = useTranslation()
  const dateLocale = useDateLocale()
  const { colors } = useAppTheme()
  const [matchId, setMatchId] = useState(lockedMatchId ?? '')
  const [playerIds, setPlayerIds] = useState<string[]>([])
  const [category, setCategory] = useState<VideoClipCategory>('highlight')
  const [title, setTitle] = useState('')
  const [videoUri, setVideoUri] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const selectedMatch = useMemo(() => matches.find((m) => m.id === matchId), [matches, matchId])
  const suggestedPlayers = useMemo(
    () => (selectedMatch ? [...selectedMatch.teamA, ...selectedMatch.teamB] : []),
    [selectedMatch],
  )

  const selectMatch = (id: string) => {
    setMatchId(id)
    setPlayerIds(id && currentPlayerId ? [currentPlayerId] : [])
  }

  const togglePlayer = (id: string) => {
    setPlayerIds((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]))
  }

  const pickVideo = async () => {
    const { granted } = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (!granted) {
      Alert.alert(t('Permiso necesario'), t('Necesitamos acceso a tus videos para elegir un archivo.'))
      return
    }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['videos'] })
    if (!result.canceled && result.assets[0]) {
      setVideoUri(result.assets[0].uri)
    }
  }

  const reset = () => {
    setMatchId(lockedMatchId ?? '')
    setPlayerIds([])
    setCategory('highlight')
    setTitle('')
    setVideoUri(null)
  }

  const canSubmit = matchId !== '' && playerIds.length > 0 && videoUri !== null && !submitting

  const handleSubmit = async () => {
    if (!canSubmit || !videoUri) return
    setSubmitting(true)
    try {
      await onSubmit({ matchId, playerIds, category, title: title.trim() || undefined }, videoUri)
      reset()
    } catch (e) {
      Alert.alert(t('Error'), e instanceof Error ? e.message : t('No se pudo subir el clip.'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleClose = () => {
    reset()
    onClose()
  }

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={handleClose}>
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.header}>
            <ThemedText style={[styles.title, { color: colors.text }]}>{t('Subir clip')}</ThemedText>
            <Pressable
              onPress={handleClose}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel={t('Cerrar')}
            >
              <MaterialIcons name="close" size={24} color={colors.text} />
            </Pressable>
          </View>

          <View>
            <ThemedText style={[styles.fieldLabel, { color: colors.text }]}>{t('Partido')}</ThemedText>
            {lockedMatchId ? (
              <View style={[styles.optionRow, { borderColor: colors.border }]}>
                <ThemedText style={[styles.optionText, { color: colors.text }]}>
                  {selectedMatch
                    ? `${new Date(selectedMatch.date).toLocaleDateString(dateLocale)} · ${selectedMatch.type}`
                    : '—'}
                </ThemedText>
              </View>
            ) : (
              matches.map((m) => (
                <Pressable
                  key={m.id}
                  onPress={() => selectMatch(m.id)}
                  style={[styles.optionRow, { borderColor: matchId === m.id ? colors.primaryText : colors.border }]}
                  accessibilityRole="button"
                  accessibilityLabel={t('Partido {{date}} {{matchType}}', {
                    date: new Date(m.date).toLocaleDateString(dateLocale),
                    matchType: m.type,
                  })}
                  accessibilityState={{ selected: matchId === m.id }}
                >
                  <ThemedText style={[styles.optionText, { color: colors.text }]}>
                    {new Date(m.date).toLocaleDateString(dateLocale)} · {m.type}
                  </ThemedText>
                  {matchId === m.id && <MaterialIcons name="check" size={18} color={colors.primaryText} />}
                </Pressable>
              ))
            )}
          </View>

          {selectedMatch && (
            <View>
              <ThemedText style={[styles.fieldLabel, { color: colors.text }]}>{t('Jugadores en el clip')}</ThemedText>
              {suggestedPlayers.map((p) => (
                <Pressable
                  key={p.id}
                  onPress={() => togglePlayer(p.id)}
                  style={styles.playerRow}
                  accessibilityRole="checkbox"
                  accessibilityLabel={p.name}
                  accessibilityState={{ checked: playerIds.includes(p.id) }}
                >
                  <MaterialIcons
                    name={playerIds.includes(p.id) ? 'check-box' : 'check-box-outline-blank'}
                    size={22}
                    color={playerIds.includes(p.id) ? colors.primaryText : colors.muted}
                  />
                  <ThemedText>{p.name}</ThemedText>
                </Pressable>
              ))}
            </View>
          )}

          <View>
            <ThemedText style={[styles.fieldLabel, { color: colors.text }]}>{t('Categoría')}</ThemedText>
            <View style={styles.categoryRow}>
              {VIDEO_CLIP_CATEGORIES.map((c) => (
                <Pressable
                  key={c.value}
                  onPress={() => setCategory(c.value)}
                  style={[
                    styles.categoryChip,
                    { borderColor: category === c.value ? colors.primaryText : colors.border },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={c.label}
                  accessibilityState={{ selected: category === c.value }}
                >
                  <ThemedText>{c.icon}</ThemedText>
                  <ThemedText>{c.label}</ThemedText>
                </Pressable>
              ))}
            </View>
          </View>

          <View>
            <ThemedText style={[styles.fieldLabel, { color: colors.text }]}>{t('Título (opcional)')}</ThemedText>
            <TextInput
              value={title}
              onChangeText={setTitle}
              style={[styles.input, { borderColor: colors.border, color: colors.text }]}
              placeholderTextColor={colors.muted}
            />
          </View>

          <Pressable
            onPress={pickVideo}
            style={[styles.pickBtn, { borderColor: colors.border }]}
            accessibilityRole="button"
            accessibilityLabel={videoUri ? t('Video seleccionado, elegir otro') : t('Elegir video')}
          >
            <ThemedText>{videoUri ? t('Video seleccionado ✓ (tocá para cambiar)') : t('Elegir video')}</ThemedText>
          </Pressable>

          <Pressable
            onPress={handleSubmit}
            disabled={!canSubmit}
            style={[styles.submitBtn, { opacity: canSubmit ? 1 : 0.5 }]}
            accessibilityRole="button"
            accessibilityLabel={t('Subir clip')}
            accessibilityState={{ disabled: !canSubmit, busy: submitting }}
          >
            <PrimaryGradient />
            <ThemedText style={styles.submitText}>{submitting ? t('Subiendo...') : t('Subir clip')}</ThemedText>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  )
}
