'use client'

import type { Match, VideoClip } from '@fulbito/types'
import { useTranslation } from 'react-i18next'
import { VIDEO_CLIP_CATEGORIES } from '@fulbito/types'
import { useDateLocale } from '@/hooks/use-date-locale'

type Props = {
  clip: VideoClip
  match: Match | undefined
  canDelete: boolean
  onOpen: () => void
  onDelete: () => void
}

export default function VideoClipCard({ clip, match, canDelete, onOpen, onDelete }: Props) {
  const { t } = useTranslation()
  const dateLocale = useDateLocale()
  const meta = VIDEO_CLIP_CATEGORIES.find((c) => c.value === clip.category)
  const label = clip.title || (meta ? t(meta.label) : t('Clip'))

  return (
    <div className="relative rounded-lg border bg-gray-50">
      <button
        type="button"
        onClick={onOpen}
        className="w-full text-left rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
        aria-label={t('Ver clip: {{label}}', { label })}
      >
        <div className="relative h-24 bg-black rounded-t-lg overflow-hidden">
          <video
            src={`${clip.url}#t=0.1`}
            muted
            playsInline
            preload="metadata"
            aria-hidden="true"
            className="w-full h-full object-cover pointer-events-none"
          />
          <span
            className="absolute bottom-1 left-1 text-xs bg-black/70 text-white rounded px-1.5 py-0.5 flex items-center gap-1"
            aria-hidden="true"
          >
            {meta?.icon ?? '🎬'}
          </span>
        </div>
        <div className="px-2 pb-2 pt-1 text-center">
          <div className="text-xs font-medium truncate">{label}</div>
          {match && (
            <div className="text-[10px] text-gray-700">{new Date(match.date).toLocaleDateString(dateLocale)}</div>
          )}
        </div>
      </button>
      {canDelete && (
        <button
          type="button"
          onClick={onDelete}
          aria-label={t('Eliminar clip: {{label}}', { label })}
          className="absolute top-1 right-1 z-10 text-xs bg-white/90 rounded-full w-6 h-6 flex items-center justify-center hover:bg-orange-100 focus:outline-none focus:ring-2 focus:ring-orange-500"
        >
          🗑
        </button>
      )}
    </div>
  )
}
