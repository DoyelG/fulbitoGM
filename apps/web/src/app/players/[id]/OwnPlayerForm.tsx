'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { Player } from '@fulbito/types'
import { uploadPlayerPhoto } from '@fulbito/firebase'
import { positionOptions } from '@fulbito/utils'
import Button from '@/components/Button'
import Chevron from '@/app/shared/Icons/Chevron'
import { usePlayerStore } from '@/store/usePlayerStore'
import OwnPlayerPhotoUpload from '@/app/players/[id]/OwnPlayerPhotoUpload'

const NAME_MAX_LENGTH = 40

const fieldClassName =
  'mt-1 h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500'

type SaveState = { kind: 'idle' } | { kind: 'saving' } | { kind: 'saved' } | { kind: 'error'; message: string }

type OwnPlayerFormProps = {
  player: Player
  onPhotoPreviewChange: (url: string | null) => void
  onSaved: () => void
}

export default function OwnPlayerForm({ player, onPhotoPreviewChange, onSaved }: OwnPlayerFormProps) {
  const updatePlayer = usePlayerStore((state) => state.updatePlayer)
  const [name, setName] = useState(player.name)
  const [position, setPosition] = useState(player.position)
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [saveState, setSaveState] = useState<SaveState>({ kind: 'idle' })
  const [canCancel, setCanCancel] = useState(false)
  const abortControllerRef = useRef<AbortController | null>(null)
  const isSaving = saveState.kind === 'saving'

  useEffect(() => {
    if (!photoFile) return
    const previewUrl = URL.createObjectURL(photoFile)
    onPhotoPreviewChange(previewUrl)
    return () => {
      URL.revokeObjectURL(previewUrl)
      onPhotoPreviewChange(null)
    }
  }, [photoFile, onPhotoPreviewChange])

  const trimmedName = name.trim()
  const hasChanges = trimmedName !== player.name || position !== player.position || photoFile !== null
  const canSubmit = trimmedName.length > 0 && hasChanges && saveState.kind !== 'saving'

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!canSubmit) return
    setSaveState({ kind: 'saving' })
    const controller = new AbortController()
    abortControllerRef.current = controller
    try {
      let photoUrl: string | undefined
      if (photoFile) {
        setCanCancel(true)
        photoUrl = await uploadPlayerPhoto(photoFile, player.tournamentId, player.id, controller.signal)
        setCanCancel(false)
        controller.signal.throwIfAborted()
      }
      await updatePlayer(player.id, { name: trimmedName, position, ...(photoUrl ? { photoUrl } : {}) })
      setPhotoFile(null)
      setSaveState({ kind: 'saved' })
      onSaved()
    } catch {
      setSaveState(
        controller.signal.aborted
          ? { kind: 'idle' }
          : { kind: 'error', message: 'No se pudieron guardar los cambios. Probá de nuevo.' },
      )
    } finally {
      abortControllerRef.current = null
      setCanCancel(false)
    }
  }

  const handleCancel = () => abortControllerRef.current?.abort()

  return (
    <form onSubmit={(event) => void handleSubmit(event)} className="grid gap-3" aria-busy={isSaving}>
      <h3 className="text-sm font-semibold text-gray-900">Tu jugador</h3>
      <OwnPlayerPhotoUpload
        hasPhoto={Boolean(player.photoUrl)}
        file={photoFile}
        disabled={isSaving}
        onSelect={(file) => {
          setPhotoFile(file)
          setSaveState({ kind: 'idle' })
        }}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="own-player-name" className="block text-sm font-medium text-gray-900">
            Nombre
          </label>
          <input
            id="own-player-name"
            type="text"
            required
            disabled={isSaving}
            maxLength={NAME_MAX_LENGTH}
            value={name}
            onChange={(event) => {
              setName(event.target.value)
              setSaveState({ kind: 'idle' })
            }}
            aria-describedby={saveState.kind === 'error' ? 'own-player-error' : undefined}
            className={fieldClassName}
          />
        </div>
        <div>
          <label htmlFor="own-player-position" className="block text-sm font-medium text-gray-900">
            Posición
          </label>
          <div className="relative">
            <select
              id="own-player-position"
              value={position}
              disabled={isSaving}
              onChange={(event) => {
                setPosition(event.target.value)
                setSaveState({ kind: 'idle' })
              }}
              aria-describedby={saveState.kind === 'error' ? 'own-player-error' : undefined}
              className={`${fieldClassName} appearance-none pr-9`}
            >
              {positionOptions.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <Chevron select />
          </div>
        </div>
      </div>
      <div className="flex items-center justify-end gap-3">
        <p aria-live="polite" className="text-sm">
          {saveState.kind === 'saved' && <span className="text-gray-700">Cambios guardados.</span>}
          {saveState.kind === 'error' && (
            <span id="own-player-error" role="alert" className="text-orange-700">
              {saveState.message}
            </span>
          )}
        </p>
        {isSaving && (
          <Button type="button" variant="soft" size="md" onClick={handleCancel} disabled={!canCancel}>
            Cancelar
          </Button>
        )}
        <Button type="submit" variant="primary" size="md" disabled={!canSubmit}>
          {isSaving ? 'Guardando…' : 'Guardar'}
        </Button>
      </div>
    </form>
  )
}
