import MaterialIcons from '@expo/vector-icons/MaterialIcons'
import type { Match, VideoClip, VideoClipCategory } from '@fulbito/types'
import { VIDEO_CLIP_CATEGORIES } from '@fulbito/types'
import { canDeleteVideoClip } from '@fulbito/utils'
import { useMemo, useState } from 'react'
import { Alert, Pressable, ScrollView, View } from 'react-native'

import { VideoClipCarousel } from '@/components/players/detail/video-clip-carousel'
import { VideoClipUploadModal } from '@/components/players/detail/video-clip-upload-modal'
import { ThemedText } from '@/components/themed-text'
import { VideoClipPlaybackModal } from '@/components/video-clip-playback-modal'
import { PrimaryColors } from '@/constants/theme'
import { useFirebaseAuth } from '@/contexts/FirebaseAuthContext'
import { useCanManageTournament } from '@/hooks/use-can-manage-tournament'
import { useVideoClipsData } from '@/hooks/use-video-clips-data'
import { useAppTheme } from '@/hooks/use-theme'

import { styles } from './player-clips-section.styles'
import { PrimaryGradient } from '@/components/primary-gradient'
import { useTranslation } from 'react-i18next'

type Props = {
  matches: Match[]
  canUpload: boolean
  extraClips?: VideoClip[]
  extraMatches?: Match[]
} & ({ playerId: string; matchId?: never } | { matchId: string; playerId?: never })

export function PlayerClipsSection({ playerId, matchId, matches, canUpload, extraClips, extraMatches }: Props) {
  const { t } = useTranslation()
  const { colors } = useAppTheme()
  const { user } = useFirebaseAuth()
  const canManage = useCanManageTournament()
  const { videoClips, addVideoClip, deleteVideoClip, error } = useVideoClipsData()
  const [clipFilter, setClipFilter] = useState<VideoClipCategory | 'all'>('all')
  const [uploadVisible, setUploadVisible] = useState(false)
  const [playbackUrl, setPlaybackUrl] = useState<string | null>(null)

  const ownClips = useMemo(
    () =>
      videoClips.filter((clip) =>
        matchId ? clip.matchId === matchId : playerId !== undefined && clip.playerIds.includes(playerId),
      ),
    [videoClips, matchId, playerId],
  )
  const ownClipIds = useMemo(() => new Set(ownClips.map((clip) => clip.id)), [ownClips])
  const playerClips = useMemo(
    () => (extraClips ? [...ownClips, ...extraClips.filter((clip) => !ownClipIds.has(clip.id))] : ownClips),
    [ownClips, ownClipIds, extraClips],
  )
  const uploadMatches = useMemo(
    () => (matchId ? matches.filter((match) => match.id === matchId) : matches),
    [matches, matchId],
  )
  const filteredClips = useMemo(
    () => (clipFilter === 'all' ? playerClips : playerClips.filter((clip) => clip.category === clipFilter)),
    [playerClips, clipFilter],
  )
  const matchById = useMemo(
    () => new Map([...(extraMatches ?? []), ...matches].map((match) => [match.id, match])),
    [matches, extraMatches],
  )

  const handleDeleteClip = (clipId: string, label: string) => {
    Alert.alert(t('Eliminar clip'), t('¿Eliminar "{{label}}"?', { label }), [
      { text: t('Cancelar'), style: 'cancel' },
      { text: t('Eliminar'), style: 'destructive', onPress: () => void deleteVideoClip(clipId) },
    ])
  }

  return (
    <>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filterRow}
      >
        <ClipFilterChip
          label={t('Todos')}
          accessibilityLabel={t('Todos los clips')}
          selected={clipFilter === 'all'}
          onPress={() => setClipFilter('all')}
        />
        {VIDEO_CLIP_CATEGORIES.map((category) => (
          <ClipFilterChip
            key={category.value}
            label={`${category.icon} ${category.label}`}
            accessibilityLabel={category.label}
            selected={clipFilter === category.value}
            onPress={() => setClipFilter(category.value)}
          />
        ))}
      </ScrollView>

      {canUpload && (
        <Pressable
          onPress={() => setUploadVisible(true)}
          style={styles.uploadButton}
          accessibilityRole="button"
          accessibilityLabel={t('Subir clip')}
        >
          <PrimaryGradient />
          <ThemedText style={styles.uploadButtonText}>{t('+ Subir clip')}</ThemedText>
        </Pressable>
      )}

      {error ? (
        <View
          style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
          accessibilityLiveRegion="polite"
        >
          <MaterialIcons name="error-outline" size={32} color={colors.muted} />
          <ThemedText style={[styles.emptyText, { color: colors.muted }]}>
            {t('No se pudieron cargar los clips')}
          </ThemedText>
        </View>
      ) : filteredClips.length === 0 ? (
        <View style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <MaterialIcons name="movie" size={32} color={colors.muted} />
          <ThemedText style={[styles.emptyText, { color: colors.muted }]}>
            {matchId ? t('Sin clips para este partido') : t('Sin clips para este jugador')}
          </ThemedText>
        </View>
      ) : (
        <VideoClipCarousel
          clips={filteredClips}
          matchById={matchById}
          canDelete={(clip) => ownClipIds.has(clip.id) && canDeleteVideoClip(clip, user?.uid, canManage)}
          onOpen={(clipId) => {
            const clip = filteredClips.find((item) => item.id === clipId)
            if (clip) setPlaybackUrl(clip.url)
          }}
          onDelete={(clipId) => {
            const clip = filteredClips.find((item) => item.id === clipId)
            handleDeleteClip(clipId, clip?.title || 'clip')
          }}
        />
      )}

      <VideoClipUploadModal
        visible={uploadVisible}
        matches={uploadMatches}
        currentPlayerId={playerId}
        lockedMatchId={matchId}
        onSubmit={async (data, uri) => {
          await addVideoClip(data, uri)
          setUploadVisible(false)
        }}
        onClose={() => setUploadVisible(false)}
      />

      <VideoClipPlaybackModal url={playbackUrl} onClose={() => setPlaybackUrl(null)} />
    </>
  )
}

type ClipFilterChipProps = {
  label: string
  accessibilityLabel: string
  selected: boolean
  onPress: () => void
}

function ClipFilterChip({ label, accessibilityLabel, selected, onPress }: ClipFilterChipProps) {
  const { colors, isDark } = useAppTheme()

  return (
    <Pressable
      onPress={onPress}
      hitSlop={4}
      style={[
        styles.filterChip,
        selected
          ? { borderColor: PrimaryColors.border }
          : { backgroundColor: colors.chipBg, borderColor: colors.chipBorder },
      ]}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected }}
    >
      {selected && <PrimaryGradient />}
      <ThemedText
        style={[
          styles.filterChipText,
          { color: selected ? PrimaryColors.onPrimary : isDark ? colors.text : colors.muted },
        ]}
      >
        {label}
      </ThemedText>
    </Pressable>
  )
}
