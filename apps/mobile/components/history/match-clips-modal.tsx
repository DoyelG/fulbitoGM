import type { Match, VideoClip } from '@fulbito/types'
import MaterialIcons from '@expo/vector-icons/MaterialIcons'
import { canDeleteVideoClip } from '@fulbito/utils'
import { useMemo, useState } from 'react'
import { Alert, Modal, Pressable, View } from 'react-native'

import { ThemedText } from '@/components/themed-text'
import { VideoClipCarousel } from '@/components/players/detail/video-clip-carousel'
import { VideoClipPlaybackModal } from '@/components/video-clip-playback-modal'
import { useFirebaseAuth } from '@/contexts/FirebaseAuthContext'
import { useAppTheme } from '@/hooks/use-theme'
import { styles } from './match-clips-modal.styles'
import { PrimaryGradient } from '@/components/primary-gradient'
import { useTranslation } from 'react-i18next'

type Props = {
  visible: boolean
  match: Match | null
  clips: VideoClip[]
  canManage: boolean
  onDelete: (clipId: string) => Promise<void>
  onAddVideo: () => void
  onClose: () => void
}

export function MatchClipsModal({ visible, match, clips, canManage, onDelete, onAddVideo, onClose }: Props) {
  const { t } = useTranslation()
  const { colors } = useAppTheme()
  const { user } = useFirebaseAuth()
  const [playbackUrl, setPlaybackUrl] = useState<string | null>(null)

  const matchById = useMemo(() => (match ? new Map([[match.id, match]]) : new Map()), [match])

  const handleDelete = (clipId: string) => {
    Alert.alert(t('Eliminar clip'), t('¿Eliminar este clip?'), [
      { text: t('Cancelar'), style: 'cancel' },
      {
        text: t('Eliminar'),
        style: 'destructive',
        onPress: async () => {
          try {
            await onDelete(clipId)
          } catch (e) {
            Alert.alert(t('Error'), e instanceof Error ? e.message : t('No se pudo eliminar el clip.'))
          }
        },
      },
    ])
  }

  return (
    <>
      <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
        <View style={styles.overlay}>
          <View style={[styles.card, { backgroundColor: colors.background }]}>
            <View style={styles.header}>
              <ThemedText style={[styles.title, { color: colors.text }]} numberOfLines={1}>
                {t('Clips')}
                {match?.name ? `: ${match.name}` : ''}
              </ThemedText>
              <Pressable
                onPress={onClose}
                style={styles.closeBtn}
                accessibilityRole="button"
                accessibilityLabel={t('Cerrar')}
              >
                <MaterialIcons name="close" size={24} color={colors.text} />
              </Pressable>
            </View>

            {canManage && (
              <Pressable
                onPress={onAddVideo}
                style={styles.addVideoBtn}
                accessibilityRole="button"
                accessibilityLabel={t('Subir clip')}
              >
                <PrimaryGradient />
                <ThemedText style={styles.addVideoBtnText}>{t('+ Subir clip')}</ThemedText>
              </Pressable>
            )}

            {clips.length === 0 ? (
              <View style={styles.emptyWrap}>
                <MaterialIcons name="movie" size={32} color={colors.muted} />
                <ThemedText style={[styles.emptyText, { color: colors.muted }]}>
                  {t('Sin clips para este partido')}
                </ThemedText>
              </View>
            ) : (
              <VideoClipCarousel
                clips={clips}
                matchById={matchById}
                canDelete={(clip) => canDeleteVideoClip(clip, user?.uid, canManage)}
                onOpen={(clipId) => {
                  const clip = clips.find((c) => c.id === clipId)
                  if (clip) setPlaybackUrl(clip.url)
                }}
                onDelete={handleDelete}
              />
            )}
          </View>
        </View>
      </Modal>

      <VideoClipPlaybackModal url={playbackUrl} onClose={() => setPlaybackUrl(null)} />
    </>
  )
}
