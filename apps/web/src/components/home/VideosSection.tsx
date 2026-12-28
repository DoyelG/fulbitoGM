'use client'

import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { VideoClipCategory } from '@fulbito/types'
import { formatLongMatchDate } from '@fulbito/utils'
import Modal from '@/components/Modal'
import { useDateLocale } from '@/hooks/use-date-locale'
import { useMatchStore } from '@/store/useMatchStore'
import { useVideoClipStore } from '@/store/useVideoClipStore'
import VideoCarousel from './VideoCarousel'
import VideoFilters, { type VideoFilter } from './VideoFilters'
import VideosSkeleton from './VideosSkeleton'
import VideoThumb, { clipLabel } from './VideoThumb'
import WidgetError from './WidgetError'
import CardTitle from './CardTitle'

export default function VideosSection() {
  const { t } = useTranslation()
  const dateLocale = useDateLocale()
  const clips = useVideoClipStore((s) => s.videoClips)
  const status = useVideoClipStore((s) => s.videoClipsInit)
  const initLoad = useVideoClipStore((s) => s.initLoad)
  const matches = useMatchStore((s) => s.matches)
  const [filter, setFilter] = useState<VideoFilter>('all')
  const [openId, setOpenId] = useState<string | null>(null)

  useEffect(() => {
    if (status === 'idle') void initLoad()
  }, [status, initLoad])

  const dateByMatchId = useMemo(
    () => new Map(matches.map((m) => [m.id, formatLongMatchDate(m.date, dateLocale)])),
    [matches, dateLocale],
  )
  const counts = useMemo(() => {
    const out: Partial<Record<VideoClipCategory, number>> = {}
    for (const c of clips) out[c.category] = (out[c.category] ?? 0) + 1
    return out
  }, [clips])
  const visible = useMemo(
    () => (filter === 'all' ? clips : clips.filter((c) => c.category === filter)),
    [clips, filter],
  )
  const openClip = clips.find((c) => c.id === openId) ?? null

  if (status === 'loaded' && clips.length === 0) return null

  return (
    <section
      aria-labelledby="videos-title"
      aria-busy={status === 'idle' || status === 'loading'}
      className="h-full rounded-2xl border lg:flex lg:flex-col border-gray-200 bg-white p-5 shadow-sm"
    >
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <CardTitle id="videos-title" title={t('Videos')} emoji="🎬" tone="night" />
        {status === 'loaded' && (
          <VideoFilters active={filter} counts={counts} total={clips.length} onChange={setFilter} />
        )}
      </header>

      {(status === 'idle' || status === 'loading') && <VideosSkeleton />}
      {status === 'error' && <WidgetError onRetry={() => void initLoad()} />}
      {status === 'loaded' && (
        <VideoCarousel key={filter} itemCount={visible.length}>
          {visible.map((clip) => (
            <li key={clip.id} className="w-64 shrink-0 snap-start sm:w-72 lg:flex lg:w-[80%] lg:flex-col">
              <VideoThumb clip={clip} matchDate={dateByMatchId.get(clip.matchId)} onOpen={() => setOpenId(clip.id)} />
            </li>
          ))}
        </VideoCarousel>
      )}

      <Modal
        open={openClip !== null}
        onClose={() => setOpenId(null)}
        title={openClip ? clipLabel(openClip, t) : t('Video')}
        size="large"
      >
        {openClip && (
          <video controls autoPlay playsInline className="max-h-[75vh] w-full rounded" src={openClip.url}>
            {t('Tu navegador no soporta la reproducción de video.')}
          </video>
        )}
      </Modal>
    </section>
  )
}
