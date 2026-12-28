'use client'

import { useParams, useRouter } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import PlayerForm from '../../PlayerForm'
import { useEffect } from 'react'
import { useFirebaseAuth } from '@/contexts/FirebaseAuthContext'
import { useCanManageTournament } from '@/hooks/use-can-manage-tournament'
import PageTitle from '@/components/PageTitle'

export default function EditPlayerPage() {
  const { t } = useTranslation()
  const { loading } = useFirebaseAuth()
  const canManage = useCanManageTournament()
  const router = useRouter()
  useEffect(() => {
    if (!loading && !canManage) router.replace('/login')
  }, [loading, canManage, router])
  const { id } = useParams()
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <PageTitle>{t('Editar jugador')}</PageTitle>
      <PlayerForm mode="edit" playerId={id as string} />
    </div>
  )
}
