'use client'

import { useTranslation } from 'react-i18next'
import Spinner from '@/components/Spinner'

type InfiniteScrollSentinelProps = {
  sentinelRef: (node: HTMLElement | null) => void
  label?: string
  className?: string
}

export const InfiniteScrollSentinel = ({ sentinelRef, label, className = '' }: InfiniteScrollSentinelProps) => {
  const { t } = useTranslation()
  return (
    <div ref={sentinelRef}>
      <Spinner label={label ?? t('Cargando más…')} className={`justify-center py-6 ${className}`} />
    </div>
  )
}
