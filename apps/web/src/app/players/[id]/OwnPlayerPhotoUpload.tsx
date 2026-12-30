'use client'

import { useRef, useState, type ChangeEvent } from 'react'
import { FiCamera } from 'react-icons/fi'
import { PLAYER_PHOTO_MAX_BYTES } from '@fulbito/firebase'
import Button from '@/components/Button'

type OwnPlayerPhotoUploadProps = {
  hasPhoto: boolean
  file: File | null
  disabled: boolean
  onSelect: (file: File) => void
}

export default function OwnPlayerPhotoUpload({ hasPhoto, file, disabled, onSelect }: OwnPlayerPhotoUploadProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0]
    event.target.value = ''
    if (!selected) return
    if (!selected.type.startsWith('image/')) {
      setErrorMessage('Elegí un archivo de imagen.')
      return
    }
    if (selected.size > PLAYER_PHOTO_MAX_BYTES) {
      setErrorMessage('La foto puede pesar hasta 5 MB.')
      return
    }
    setErrorMessage(null)
    onSelect(selected)
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        variant="soft"
        size="sm"
        onClick={() => fileInputRef.current?.click()}
        disabled={disabled}
        aria-describedby={errorMessage ? 'own-player-photo-error' : undefined}
      >
        <FiCamera aria-hidden />
        {hasPhoto || file ? 'Cambiar foto' : 'Subir foto'}
      </Button>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleChange}
        tabIndex={-1}
        aria-hidden
        className="hidden"
      />
      {file && !errorMessage && (
        <p role="status" className="text-sm text-gray-700">
          Foto elegida: {file.name}. Se sube al guardar.
        </p>
      )}
      {errorMessage && (
        <p id="own-player-photo-error" role="alert" className="text-sm text-orange-700">
          {errorMessage}
        </p>
      )}
    </div>
  )
}
