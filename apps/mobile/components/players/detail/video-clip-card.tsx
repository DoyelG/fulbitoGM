import type { Match, VideoClip } from '@fulbito/types'
import { VIDEO_CLIP_CATEGORIES } from '@fulbito/types'
import MaterialIcons from '@expo/vector-icons/MaterialIcons'
import { useVideoPlayer, VideoView } from 'expo-video'
import { Pressable, View } from 'react-native'

import { ThemedText } from '@/components/themed-text'
import { useDateLocale } from '@/hooks/use-date-locale'
import { useAppTheme } from '@/hooks/use-theme'
import { styles } from './video-clip-card.styles'
import { ContrastColors } from '@/constants/theme'
import { useTranslation } from 'react-i18next'

type Props = {
  clip: VideoClip
  match: Match | undefined
  canDelete: boolean
  onOpen: () => void
  onDelete: () => void
}

export function VideoClipCard({ clip, match, canDelete, onOpen, onDelete }: Props) {
  const { t } = useTranslation()
  const dateLocale = useDateLocale()
  const { colors } = useAppTheme()
  const meta = VIDEO_CLIP_CATEGORIES.find((c) => c.value === clip.category)
  const label = clip.title || meta?.label || t('Clip')

  const player = useVideoPlayer(clip.url, (p) => {
    p.muted = true
  })

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Pressable
        onPress={onOpen}
        style={styles.pressable}
        accessibilityRole="button"
        accessibilityLabel={t('Ver clip: {{label}}', { label })}
      >
        <View style={styles.thumbnail}>
          <VideoView
            player={player}
            style={styles.video}
            contentFit="cover"
            nativeControls={false}
            allowsPictureInPicture={false}
            pointerEvents="none"
          />
          <View style={styles.categoryBadge} pointerEvents="none">
            <ThemedText style={styles.categoryBadgeIcon}>{meta?.icon ?? '🎬'}</ThemedText>
          </View>
        </View>
        <View style={styles.labelBlock}>
          <ThemedText style={[styles.label, { color: colors.text }]} numberOfLines={1}>
            {label}
          </ThemedText>
          {match && (
            <ThemedText style={[styles.date, { color: colors.muted }]}>
              {new Date(match.date).toLocaleDateString(dateLocale)}
            </ThemedText>
          )}
        </View>
      </Pressable>
      {canDelete && (
        <Pressable
          onPress={onDelete}
          style={styles.deleteBtn}
          accessibilityRole="button"
          accessibilityLabel={t('Eliminar clip: {{label}}', { label })}
        >
          <MaterialIcons name="delete" size={18} color={ContrastColors.onColor} />
        </Pressable>
      )}
    </View>
  )
}
