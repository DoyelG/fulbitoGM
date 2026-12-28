'use client'

import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { MATCH_HOUR_OPTIONS, formatMatchClock } from '@fulbito/utils'
import Chevron from '@/app/shared/Icons/Chevron'

type Props = {
  id: string
  value: number | null
  onChange: (hour: number | null) => void
  labelClassName?: string
}

const OPTIONS: (number | null)[] = [null, ...MATCH_HOUR_OPTIONS]

const LIST_MAX_HEIGHT = 220

function optionLabel(hour: number | null): string {
  return hour === null ? '-' : formatMatchClock(hour)
}

export default function TimeField({ id, value, onChange, labelClassName = 'block text-sm font-medium' }: Props) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [openUp, setOpenUp] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)
  const selectedRef = useRef<HTMLLIElement>(null)
  const listId = `${id}-list`

  useEffect(() => {
    if (!open) return
    selectedRef.current?.scrollIntoView({ block: 'nearest' })
    const onMouseDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onMouseDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onMouseDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const toggle = () => {
    if (!open && wrapRef.current) {
      const rect = wrapRef.current.getBoundingClientRect()
      const spaceBelow = window.innerHeight - rect.bottom
      setOpenUp(spaceBelow < LIST_MAX_HEIGHT + 8 && rect.top > spaceBelow)
    }
    setOpen((o) => !o)
  }

  const select = (hour: number | null) => {
    onChange(hour)
    setOpen(false)
  }

  return (
    <div ref={wrapRef} className="relative inline-flex flex-col gap-1 w-24">
      <label htmlFor={id} className={labelClassName}>
        {t('Hora')}
      </label>
      <button
        id={id}
        type="button"
        onClick={toggle}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        className="relative flex h-10 w-full items-center rounded-md border border-gray-300 bg-white pl-3 pr-8 text-[15px] focus-visible:outline-1 focus-visible:outline-primary"
      >
        <span>{optionLabel(value)}</span>
        <Chevron select direction={open ? 'up' : 'down'} />
      </button>
      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-labelledby={id}
          className={`absolute left-0 z-20 w-full max-h-[220px] overflow-auto bg-white border border-gray-300 rounded-md shadow-md ${
            openUp ? 'bottom-full mb-1' : 'top-full mt-1'
          }`}
        >
          {OPTIONS.map((h) => {
            const selected = value === h
            return (
              <li
                key={String(h)}
                ref={selected ? selectedRef : undefined}
                role="option"
                aria-selected={selected}
                tabIndex={0}
                onClick={() => select(h)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    select(h)
                  }
                }}
                className={`px-2.5 py-2 text-[15px] focus:outline-none ${
                  selected
                    ? 'bg-primary text-white cursor-pointer'
                    : 'cursor-pointer hover:bg-primary/10 focus:bg-primary/10'
                }`}
              >
                {optionLabel(h)}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
