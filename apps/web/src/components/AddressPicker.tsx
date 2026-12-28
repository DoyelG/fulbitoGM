'use client'

import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Address, MatchLocation } from '@fulbito/types'
import { addressToMatchLocation } from '@fulbito/utils'
import { useAddressStore, type AddressInput } from '@/store/useAddressStore'
import Modal from './Modal'
import AddressForm from './addresses/AddressForm'
import AddressManagerModal from './addresses/AddressManagerModal'
import AddressActionsMenu from './addresses/AddressActionsMenu'
import Chevron from '@/app/shared/Icons/Chevron'

type AddressPickerProps = {
  id?: string
  value: MatchLocation | null
  onChange: (value: MatchLocation | null) => void
}

export default function AddressPicker({ id, value, onChange }: AddressPickerProps) {
  const { t } = useTranslation()
  const { addresses: allAddresses, initLoad, addAddress } = useAddressStore()
  const addresses = allAddresses.filter((address) => address.name?.trim())
  const [modal, setModal] = useState<'none' | 'create' | 'manage'>('none')
  const [createError, setCreateError] = useState<string | null>(null)

  useEffect(() => {
    initLoad()
  }, [initLoad])

  const selectedAddress = addresses.find((address) => address.id === value?.addressId)

  const handleCreate = async (data: AddressInput) => {
    setCreateError(null)
    try {
      const address = await addAddress(data)
      onChange(addressToMatchLocation(address))
      setModal('none')
    } catch {
      setCreateError(t('No se pudo guardar la cancha.'))
    }
  }

  const handleAddressUpdated = (address: Address) => {
    if (address.id === value?.addressId) onChange(addressToMatchLocation(address))
  }

  const handleAddressDeleted = (id: string) => {
    if (id === value?.addressId) onChange(null)
  }

  return (
    <div className="relative w-full">
      <div className="flex h-10 w-full items-center rounded-md border border-gray-300">
        <div className="relative h-full min-w-0 flex-1">
          <select
            id={id}
            className="h-full w-full appearance-none border-none bg-transparent pl-3 pr-8 focus:outline-none"
            aria-label={t('Cancha')}
            value={selectedAddress?.id ?? ''}
            onChange={(event) => {
              const found = addresses.find((address) => address.id === event.target.value)
              onChange(found ? addressToMatchLocation(found) : null)
            }}
          >
            <option value="">{t('Seleccionar cancha...')}</option>
            {addresses.map((address) => (
              <option key={address.id} value={address.id}>
                {address.name}
              </option>
            ))}
          </select>
          <Chevron select />
        </div>
        <div className="h-7 w-px shrink-0 bg-gray-300" aria-hidden="true" />
        <AddressActionsMenu
          onAdd={() => {
            setCreateError(null)
            setModal('create')
          }}
          onManage={() => setModal('manage')}
        />
      </div>

      <Modal open={modal === 'create'} onClose={() => setModal('none')} title={t('Agregar cancha')}>
        {createError && (
          <p role="alert" className="mb-3 text-sm text-orange-700">
            {createError}
          </p>
        )}
        <AddressForm submitLabel={t('Guardar cancha')} onCancel={() => setModal('none')} onSubmit={handleCreate} />
      </Modal>

      <AddressManagerModal
        open={modal === 'manage'}
        onClose={() => setModal('none')}
        onAddressUpdated={handleAddressUpdated}
        onAddressDeleted={handleAddressDeleted}
      />
    </div>
  )
}
