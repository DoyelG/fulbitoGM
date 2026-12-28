'use client'

import { useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Match, VideoClipCategory } from '@fulbito/types'
import { VIDEO_CLIP_CATEGORIES } from '@fulbito/types'
import Button from '@/components/Button'

type UploadData = {
  matchId: string
  playerIds: string[]
  category: VideoClipCategory
  title?: string
}

type Props = {
  matches: Match[]
  currentPlayerId?: string
  lockedMatchId?: string
  onSubmit: (data: UploadData, file: File) => Promise<void>
  onCancel: () => void
  error?: string | null
}

export default function VideoClipUploadForm({
  matches,
  currentPlayerId,
  lockedMatchId,
  onSubmit,
  onCancel,
  error,
}: Props) {
  const { t } = useTranslation()
  const [matchId, setMatchId] = useState(lockedMatchId ?? '')
  const [playerIds, setPlayerIds] = useState<string[]>([])
  const [category, setCategory] = useState<VideoClipCategory>('highlight')
  const [title, setTitle] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const handleFileChange = (selected: File | null) => {
    if (selected && !selected.type.startsWith('video/')) {
      setFile(null)
      setFileError(t('"{{name}}" no es un archivo de video.', { name: selected.name }))
      return
    }
    setFileError(null)
    setFile(selected)
  }

  const selectedMatch = useMemo(() => matches.find((match) => match.id === matchId), [matches, matchId])
  const suggestedPlayers = useMemo(
    () => (selectedMatch ? [...selectedMatch.teamA, ...selectedMatch.teamB] : []),
    [selectedMatch],
  )

  const handleMatchChange = (id: string) => {
    setMatchId(id)
    setPlayerIds(id && currentPlayerId ? [currentPlayerId] : [])
  }

  const togglePlayer = (id: string) => {
    setPlayerIds((previousPlayerIds) =>
      previousPlayerIds.includes(id)
        ? previousPlayerIds.filter((playerId) => playerId !== id)
        : [...previousPlayerIds, id],
    )
  }

  const canSubmit = matchId !== '' && playerIds.length > 0 && file !== null && !submitting

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!canSubmit || !file) return
    setSubmitting(true)
    try {
      await onSubmit({ matchId, playerIds, category, title: title.trim() || undefined }, file)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div
          role="alert"
          className="rounded-md border border-orange-300 bg-orange-50 px-3 py-2 text-sm text-orange-800"
        >
          {error}
        </div>
      )}

      <div>
        <span className="block text-sm font-semibold text-gray-900 mb-1.5">📅 {t('Partido')}</span>
        {lockedMatchId ? (
          <div className="rounded-md border bg-gray-50 px-3 py-2.5 text-sm text-gray-800">
            {selectedMatch ? `${new Date(selectedMatch.date).toLocaleDateString()} · ${selectedMatch.type}` : '—'}
          </div>
        ) : (
          <select
            id="clip-match"
            required
            value={matchId}
            onChange={(event) => handleMatchChange(event.target.value)}
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary"
          >
            <option value="">{t('Elegí un partido')}</option>
            {matches.map((match) => (
              <option key={match.id} value={match.id}>
                {new Date(match.date).toLocaleDateString()} · {match.type}
              </option>
            ))}
          </select>
        )}
      </div>

      {selectedMatch && (
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="block text-sm font-semibold text-gray-900">🙋 {t('Jugadores en el clip')}</span>
            {playerIds.length > 0 && (
              <span className="text-xs font-medium text-primary bg-primary/10 rounded-full px-2 py-0.5">
                {t('{{count}} seleccionado', { count: playerIds.length })}
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto border rounded-md p-2.5 bg-gray-50/50">
            {suggestedPlayers.map((player) => {
              const active = playerIds.includes(player.id)
              return (
                <button
                  key={player.id}
                  type="button"
                  onClick={() => togglePlayer(player.id)}
                  aria-pressed={active}
                  className={`text-sm px-3 py-1.5 rounded-full border transition-colors ${
                    active
                      ? 'bg-primary text-white border-primary'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'
                  }`}
                >
                  {active ? '✓ ' : ''}
                  {player.name}
                </button>
              )
            })}
          </div>
        </div>
      )}

      <div>
        <span className="block text-sm font-semibold text-gray-900 mb-1.5">🏷️ {t('Categoría')}</span>
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label={t('Categoría del clip')}>
          {VIDEO_CLIP_CATEGORIES.map((clipCategory) => (
            <button
              key={clipCategory.value}
              type="button"
              role="tab"
              aria-selected={category === clipCategory.value}
              onClick={() => setCategory(clipCategory.value)}
              className={`text-sm px-3 py-1.5 rounded-full border transition-colors ${
                category === clipCategory.value
                  ? 'bg-primary text-white border-primary'
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'
              }`}
            >
              {clipCategory.icon} {t(clipCategory.label)}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="clip-title" className="block text-sm font-semibold text-gray-900 mb-1.5">
          ✏️ {t('Título')} <span className="font-normal text-gray-500">({t('opcional')})</span>
        </label>
        <input
          id="clip-title"
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder={t('Ej: Gol de tiro libre')}
          className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary"
        />
      </div>

      <div>
        <span className="block text-sm font-semibold text-gray-900 mb-1.5">🎬 {t('Archivo de video')}</span>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className={`w-full flex items-center gap-3 rounded-md border-2 border-dashed px-4 py-3 text-left transition-colors focus:outline-none focus:ring-2 focus:ring-primary ${
            fileError ? 'border-orange-300 bg-orange-50' : 'border-gray-300 hover:border-primary hover:bg-primary/5'
          }`}
        >
          <span className="text-2xl" aria-hidden="true">
            {fileError ? '⚠️' : file ? '✅' : '📁'}
          </span>
          <span className="min-w-0 flex-1">
            {fileError ? (
              <>
                <span className="block text-sm font-medium text-orange-800">{fileError}</span>
                <span className="block text-xs text-orange-700">{t('Click para elegir un archivo de video')}</span>
              </>
            ) : file ? (
              <>
                <span className="block text-sm font-medium text-gray-900 truncate">{file.name}</span>
                <span className="block text-xs text-gray-500">{t('Click para cambiar el archivo')}</span>
              </>
            ) : (
              <>
                <span className="block text-sm font-medium text-gray-900">{t('Elegí un video')}</span>
                <span className="block text-xs text-gray-500">{t('Sin límite de tamaño')}</span>
              </>
            )}
          </span>
        </button>
        <input
          ref={fileInputRef}
          id="clip-file"
          type="file"
          accept="video/*"
          onChange={(event) => handleFileChange(event.target.files?.[0] ?? null)}
          className="hidden"
        />
      </div>

      <div className="flex justify-end gap-2 pt-2 border-t">
        <Button variant="secondary" onClick={onCancel} className="mt-4">
          {t('Cancelar')}
        </Button>
        <Button type="submit" disabled={!canSubmit} className="mt-4">
          {submitting ? t('Subiendo...') : t('Subir clip')}
        </Button>
      </div>
    </form>
  )
}
