'use client'

import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { AddressInput } from '@/store/useAddressStore'
import Button from '@/components/Button'

type Props = {
  initial?: AddressInput
  submitLabel: string
  onCancel: () => void
  onSubmit: (data: AddressInput) => Promise<void>
}

type Coords = { lat: number; lon: number }

async function geocode(street: string): Promise<Coords | null> {
  const params = new URLSearchParams({
    format: 'json',
    limit: '1',
    q: street,
    countrycodes: 'ar',
    viewbox: '-59.3,-34.2,-57.8,-35.2',
    bounded: '1',
  })
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/search?${params}`)
    const results = (await res.json()) as Array<{ lat: string; lon: string }>
    return results[0] ? { lat: Number(results[0].lat), lon: Number(results[0].lon) } : null
  } catch {
    return null
  }
}

export default function AddressForm({ initial, submitLabel, onCancel, onSubmit }: Props) {
  const { t } = useTranslation()
  const [name, setName] = useState(initial?.name ?? '')
  const [street, setStreet] = useState(initial?.street ?? '')
  const [coords, setCoords] = useState<Coords | null | undefined>(undefined)

  const mapUrl =
    coords &&
    `https://www.openstreetmap.org/export/embed.html?bbox=${coords.lon - 0.005},${coords.lat - 0.005},${
      coords.lon + 0.005
    },${coords.lat + 0.005}&marker=${coords.lat},${coords.lon}`

  return (
    <div>
      <label htmlFor="address-name" className="block text-sm font-medium mb-1">
        {t('Nombre')}
      </label>
      <input
        id="address-name"
        placeholder={t('Ingresar el Nombre de la cancha')}
        value={name}
        onChange={(event) => {
          setName(event.target.value)
          setCoords(undefined)
        }}
        className="h-10 border rounded px-3 w-full"
      />

      <label htmlFor="address-street" className="block text-sm font-medium mb-1 mt-3">
        {t('Dirección')}
      </label>
      <input
        id="address-street"
        placeholder={t('Ingresar la Dirección de la cancha')}
        value={street}
        onChange={(event) => {
          setStreet(event.target.value)
          setCoords(undefined)
        }}
        className="h-10 border rounded px-3 w-full"
      />

      {mapUrl && (
        <iframe title={t('Vista previa de la ubicación')} src={mapUrl} className="mt-3 h-60 w-full rounded border" />
      )}
      {coords === null && <p className="mt-3 text-sm text-gray-500">{t('No se encontró esa dirección.')}</p>}

      <div className="flex gap-3 mt-6">
        <Button variant="secondary" block onClick={onCancel}>
          {t('Cancelar')}
        </Button>
        {coords === undefined ? (
          <Button block onClick={async () => setCoords(await geocode(street))} disabled={!name || !street}>
            {t('Continuar')}
          </Button>
        ) : (
          <Button block onClick={() => onSubmit({ name, street })} disabled={!coords}>
            {submitLabel}
          </Button>
        )}
      </div>
    </div>
  )
}
