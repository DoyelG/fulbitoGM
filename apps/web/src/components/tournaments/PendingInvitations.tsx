'use client'

import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { EnvelopeIcon } from '@heroicons/react/24/outline'
import { acceptInvitation, getMyInvitations, InvitationError, rejectInvitation, type AppUser } from '@fulbito/firebase'
import type { Invitation } from '@fulbito/types'
import Button from '@/components/Button'
import { useTournamentStore } from '@/store/useTournamentStore'
import { ROLE_LABELS } from './tournament-roles'

export default function PendingInvitations({ user }: { user: AppUser }) {
  const { t } = useTranslation()
  const loadMyTournaments = useTournamentStore((state) => state.loadMyTournaments)
  const setActiveTournament = useTournamentStore((state) => state.setActiveTournament)
  const [invitations, setInvitations] = useState<Invitation[]>([])
  const [respondingId, setRespondingId] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const loadInvitations = useCallback(async () => {
    try {
      setInvitations(await getMyInvitations(user.email))
    } catch {
      setErrorMessage(t('No se pudieron cargar tus invitaciones.'))
    }
  }, [t, user.email])

  useEffect(() => {
    void loadInvitations()
  }, [loadInvitations])

  const respond = async (invitation: Invitation, action: 'accept' | 'reject') => {
    setRespondingId(invitation.id)
    setErrorMessage(null)
    try {
      if (action === 'accept') {
        await acceptInvitation(invitation.id, user)
        await loadMyTournaments(user.uid)
        if (!useTournamentStore.getState().activeTournamentId) setActiveTournament(invitation.tournamentId)
      } else {
        await rejectInvitation(invitation.id, user.email)
      }
      await loadInvitations()
    } catch (error) {
      setErrorMessage(
        error instanceof InvitationError
          ? t(error.message)
          : t('No se pudo responder la invitación. Intentá de nuevo.'),
      )
    } finally {
      setRespondingId(null)
    }
  }

  if (invitations.length === 0 && !errorMessage) return null

  return (
    <section aria-labelledby="pending-invitations-title" className="mb-8">
      <h2 id="pending-invitations-title" className="mb-3 flex items-center gap-2 text-lg font-semibold text-gray-900">
        <EnvelopeIcon className="h-5 w-5 text-primary" aria-hidden />
        {t('Invitaciones pendientes')}
      </h2>
      <ul className="flex flex-col gap-3">
        {invitations.map((invitation) => (
          <li
            key={invitation.id}
            className="flex flex-wrap items-center gap-3 rounded-xl border border-primary/30 bg-primary/5 p-4"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-gray-900">{invitation.tournamentName}</p>
              <p className="text-sm text-gray-700">
                {t('Te invitaron como {{roleLabel}}', { roleLabel: t(ROLE_LABELS[invitation.role]).toLowerCase() })}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="secondary"
                disabled={respondingId !== null}
                aria-label={t('Rechazar la invitación a {{tournamentName}}', {
                  tournamentName: invitation.tournamentName,
                })}
                onClick={() => respond(invitation, 'reject')}
              >
                {t('Rechazar')}
              </Button>
              <Button
                type="button"
                disabled={respondingId !== null}
                aria-busy={respondingId === invitation.id}
                aria-label={t('Aceptar la invitación a {{tournamentName}}', {
                  tournamentName: invitation.tournamentName,
                })}
                onClick={() => respond(invitation, 'accept')}
              >
                {t('Aceptar')}
              </Button>
            </div>
          </li>
        ))}
      </ul>
      {errorMessage && (
        <p role="alert" className="mt-3 text-sm text-orange-700">
          {errorMessage}
        </p>
      )}
    </section>
  )
}
