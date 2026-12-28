'use client'

import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Match, VideoClip, VideoClipCategory } from '@fulbito/types'
import { VIDEO_CLIP_CATEGORIES } from '@fulbito/types'
import { canDeleteVideoClip } from '@fulbito/utils'
import { useFirebaseAuth } from '@/contexts/FirebaseAuthContext'
import { useCanManageTournament } from '@/hooks/use-can-manage-tournament'
import { useVideoClipStore, type NewVideoClipData } from '@/store/useVideoClipStore'
import Modal from '@/components/Modal'
import Button from '@/components/Button'
import VideoClipCarousel from '@/components/videoClips/VideoClipCarousel'
import VideoClipUploadForm from '@/components/videoClips/VideoClipUploadForm'
import WidgetError from '@/components/home/WidgetError'

type Props = {
  matches: Match[]
  canUpload: boolean
  extraClips?: VideoClip[]
  extraMatches?: Match[]
} & ({ playerId: string; matchId?: never } | { matchId: string; playerId?: never })

export default function VideoClipsSection({ playerId, matchId, matches, canUpload, extraClips, extraMatches }: Props) {
  const { t } = useTranslation()
  const { user } = useFirebaseAuth()
  const canManage = useCanManageTournament()
  const videoClips = useVideoClipStore((s) => s.videoClips)
  const videoClipsInit = useVideoClipStore((s) => s.videoClipsInit)
  const initLoad = useVideoClipStore((s) => s.initLoad)
  const addVideoClip = useVideoClipStore((s) => s.addVideoClip)
  const deleteVideoClip = useVideoClipStore((s) => s.deleteVideoClip)

  const [filter, setFilter] = useState<VideoClipCategory | 'all'>('all')
  const [uploadOpen, setUploadOpen] = useState(false)
  const [playbackClipId, setPlaybackClipId] = useState<string | null>(null)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  useEffect(() => {
    if (videoClipsInit === 'idle') initLoad()
  }, [videoClipsInit, initLoad])

  const ownClips = useMemo(
    () =>
      videoClips.filter((clip) =>
        matchId ? clip.matchId === matchId : playerId !== undefined && clip.playerIds.includes(playerId),
      ),
    [videoClips, matchId, playerId],
  )
  const ownClipIds = useMemo(() => new Set(ownClips.map((clip) => clip.id)), [ownClips])
  const scopedClips = useMemo(
    () => (extraClips ? [...ownClips, ...extraClips.filter((clip) => !ownClipIds.has(clip.id))] : ownClips),
    [ownClips, ownClipIds, extraClips],
  )
  const filteredClips = useMemo(
    () => (filter === 'all' ? scopedClips : scopedClips.filter((clip) => clip.category === filter)),
    [scopedClips, filter],
  )
  const matchById = useMemo(
    () => new Map([...(extraMatches ?? []), ...matches].map((match) => [match.id, match])),
    [matches, extraMatches],
  )
  const uploadMatches = useMemo(
    () => (matchId ? matches.filter((match) => match.id === matchId) : matches),
    [matches, matchId],
  )
  const playbackClip = playbackClipId ? (scopedClips.find((clip) => clip.id === playbackClipId) ?? null) : null

  const handleUpload = async (data: NewVideoClipData, file: File) => {
    setUploadError(null)
    try {
      await addVideoClip(data, file)
      setUploadOpen(false)
    } catch (error) {
      setUploadError(error instanceof Error ? t(error.message) : t('No se pudo subir el clip.'))
      throw error
    }
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm(t('¿Eliminar este clip?'))) return
    setDeleteError(null)
    try {
      await deleteVideoClip(id)
    } catch (error) {
      setDeleteError(error instanceof Error ? t(error.message) : t('No se pudo eliminar el clip.'))
    }
  }

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="px-4 py-3 border-b flex items-center justify-between">
        <h2 className="text-lg font-semibold">{t('Clips')}</h2>
        {canUpload && (
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setUploadError(null)
              setUploadOpen(true)
            }}
          >
            + {t('Subir clip')}
          </Button>
        )}
      </div>
      <div className="p-4" aria-busy={videoClipsInit === 'loading'}>
        {deleteError && (
          <div
            role="alert"
            className="mb-4 flex items-center justify-between rounded-md border border-orange-300 bg-orange-50 px-3 py-2 text-sm text-orange-800"
          >
            <span>{deleteError}</span>
            <button
              type="button"
              onClick={() => setDeleteError(null)}
              className="ml-3 text-orange-800 hover:text-orange-950 focus:outline-none focus:ring-2 focus:ring-orange-400 rounded"
              aria-label={t('Descartar error')}
            >
              ✕
            </button>
          </div>
        )}
        <div className="flex gap-2 mb-4 flex-wrap" role="tablist" aria-label={t('Filtrar por categoría')}>
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'all'}
            onClick={() => setFilter('all')}
            className={`px-3 py-1 rounded text-sm border ${
              filter === 'all' ? 'bg-primary text-white border-primary' : 'hover:bg-gray-50'
            }`}
          >
            {t('Todos')}
          </button>
          {VIDEO_CLIP_CATEGORIES.map((clipCategory) => (
            <button
              key={clipCategory.value}
              type="button"
              role="tab"
              aria-selected={filter === clipCategory.value}
              onClick={() => setFilter(clipCategory.value)}
              className={`px-3 py-1 rounded text-sm border ${
                filter === clipCategory.value ? 'bg-primary text-white border-primary' : 'hover:bg-gray-50'
              }`}
            >
              {clipCategory.icon} {t(clipCategory.label)}
            </button>
          ))}
        </div>

        {videoClipsInit === 'error' ? (
          <WidgetError message={t('No se pudieron cargar los clips.')} onRetry={() => void initLoad()} />
        ) : filteredClips.length === 0 ? (
          <div className="text-gray-800">
            {videoClipsInit === 'loading'
              ? t('Cargando clips...')
              : matchId
                ? t('No hay clips para este partido todavía.')
                : t('No hay clips para este jugador todavía.')}
          </div>
        ) : (
          <VideoClipCarousel
            clips={filteredClips}
            matchById={matchById}
            canDelete={(clip) => ownClipIds.has(clip.id) && canDeleteVideoClip(clip, user?.uid, canManage)}
            onOpen={setPlaybackClipId}
            onDelete={handleDelete}
          />
        )}
      </div>

      <Modal
        open={uploadOpen}
        onClose={() => {
          setUploadOpen(false)
          setUploadError(null)
        }}
        title={t('Subir clip')}
      >
        <VideoClipUploadForm
          matches={uploadMatches}
          currentPlayerId={playerId}
          lockedMatchId={matchId}
          onSubmit={handleUpload}
          onCancel={() => {
            setUploadOpen(false)
            setUploadError(null)
          }}
          error={uploadError}
        />
      </Modal>

      <Modal
        open={playbackClip !== null}
        onClose={() => setPlaybackClipId(null)}
        title={playbackClip?.title || t('Clip')}
        size="large"
      >
        {playbackClip && (
          <video controls autoPlay className="w-full max-h-[75vh] rounded" src={playbackClip.url}>
            {t('Tu navegador no soporta la reproducción de video.')}
          </video>
        )}
      </Modal>
    </div>
  )
}
