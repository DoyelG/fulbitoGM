'use client'

import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PlusIcon, TrophyIcon, UserCircleIcon, UserIcon } from '@heroicons/react/24/outline'
import { useFirebaseAuth } from '@/contexts/FirebaseAuthContext'
import type { Match, MyTournament } from '@fulbito/types'
import { getDraftMatches } from '@fulbito/firebase'
import { buildPersonalHistory, pickNextMatch, toLocalDay } from '@fulbito/utils'
import { selectPersonalTournament, useTournamentStore, type TournamentInput } from '@/store/useTournamentStore'
import { useUnreadCommentsStore } from '@/store/useUnreadCommentsStore'
import { useLinkedPlayerNames } from '@/hooks/use-linked-player-names'
import { useMyMatchEntries } from '@/hooks/use-my-match-entries'
import Button from '@/components/Button'
import EmptyState from '@/components/EmptyState'
import Modal from '@/components/Modal'
import TournamentCard from '@/components/tournaments/TournamentCard'
import PersonalTournamentForm from '@/components/tournaments/PersonalTournamentForm'
import TournamentForm from '@/components/tournaments/TournamentForm'
import TournamentConfirmDialog from '@/components/tournaments/TournamentConfirmDialog'
import PendingInvitations from '@/components/tournaments/PendingInvitations'
import VerifyEmailNotice from '@/components/tournaments/VerifyEmailNotice'
import LinkPlayerDialog from '@/components/tournaments/LinkPlayerDialog'
import AssignMyPlayerDialog from '@/components/tournaments/AssignMyPlayerDialog'

function TournamentsSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5" aria-hidden>
      {[0, 1, 2, 3].map((item) => (
        <div key={item} className="h-32 rounded-xl bg-gray-200 animate-pulse" />
      ))}
    </div>
  )
}

export default function TournamentsClient() {
  const { t } = useTranslation()
  const unreadByTournament = useUnreadCommentsStore((state) => state.unreadByTournament)
  const { user, loading: authLoading } = useFirebaseAuth()
  const {
    myTournaments,
    myTournamentsInit,
    myTournamentsUid,
    activeTournamentId,
    loadMyTournaments,
    addTournament,
    addPersonalTournament,
    editTournament,
    removeTournament,
    exitTournament,
    setActiveTournament,
  } = useTournamentStore()
  const playerNameById = useLinkedPlayerNames(myTournaments)
  const [nextMatchByTournament, setNextMatchByTournament] = useState<
    Map<string, Pick<Match, 'id' | 'date' | 'hasTime'>>
  >(new Map())
  const hasPersonalTournament = useTournamentStore(selectPersonalTournament) !== null
  const { state: entriesState } = useMyMatchEntries(myTournaments, hasPersonalTournament)
  const personalStats = useMemo(
    () => (entriesState.status === 'ready' ? buildPersonalHistory(entriesState.entries, 'all') : null),
    [entriesState],
  )
  const [createOpen, setCreateOpen] = useState(false)
  const [personalOpen, setPersonalOpen] = useState(false)
  const [editing, setEditing] = useState<MyTournament | null>(null)
  const [deleting, setDeleting] = useState<MyTournament | null>(null)
  const [leaving, setLeaving] = useState<MyTournament | null>(null)
  const [linking, setLinking] = useState<MyTournament | null>(null)
  const [photoFailed, setPhotoFailed] = useState(false)

  const tournamentIdsKey = myTournaments.map(({ tournament }) => tournament.id).join(',')
  useEffect(() => {
    if (!tournamentIdsKey) return
    let isCurrent = true
    const today = toLocalDay(new Date())
    const tournamentIds = tournamentIdsKey.split(',')
    Promise.allSettled(tournamentIds.map((tournamentId) => getDraftMatches(tournamentId))).then((results) => {
      if (!isCurrent) return
      const entries = results.flatMap((result, index) => {
        const next = result.status === 'fulfilled' ? pickNextMatch(result.value, today) : null
        return next ? [[tournamentIds[index], next] as const] : []
      })
      setNextMatchByTournament(new Map(entries))
    })
    return () => {
      isCurrent = false
    }
  }, [tournamentIdsKey])

  const playerName = (playerId: string | null) => (playerId ? (playerNameById.get(playerId) ?? null) : null)

  const handleCreate = async (data: TournamentInput) => {
    if (!user) return
    const { photoSaved } = await addTournament(data, user)
    setPhotoFailed(!photoSaved)
    setCreateOpen(false)
  }

  const handleCreatePersonal = async (playerName: string) => {
    if (!user) return
    await addPersonalTournament(playerName, user)
    setPersonalOpen(false)
  }

  const handleEdit = async (data: TournamentInput) => {
    if (!editing) return
    await editTournament(editing.tournament.id, data)
    setEditing(null)
  }

  const handleDelete = async () => {
    if (!deleting) return
    await removeTournament(deleting.tournament.id)
    setDeleting(null)
  }

  const handleLeave = async () => {
    if (!leaving) return
    await exitTournament(leaving.tournament.id)
    setLeaving(null)
  }

  const handleLinkPlayer = (item: MyTournament) => {
    if (item.tournament.id !== activeTournamentId) setActiveTournament(item.tournament.id)
    setLinking(item)
  }

  const isLoading =
    authLoading ||
    (Boolean(user) &&
      (myTournamentsInit === 'idle' || myTournamentsInit === 'loading' || myTournamentsUid !== user?.uid))

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <h1 className="text-3xl font-bold">{t('Mis torneos')}</h1>
        {user?.emailVerified && (
          <div className="flex flex-wrap gap-3">
            {!hasPersonalTournament && myTournamentsInit === 'loaded' && (
              <Button
                type="button"
                variant="tertiary"
                onClick={() => setPersonalOpen(true)}
                className="items-center gap-2"
              >
                <UserIcon className="h-5 w-5" aria-hidden />
                {t('Crear mi historia personal')}
              </Button>
            )}
            <Button type="button" onClick={() => setCreateOpen(true)} className="items-center gap-2">
              <PlusIcon className="h-5 w-5" aria-hidden />
              {t('Crear torneo')}
            </Button>
          </div>
        )}
      </div>

      {photoFailed && (
        <p role="status" className="mb-4 rounded-lg border border-orange-200 bg-orange-50 p-3 text-sm text-orange-800">
          {t('Creamos el torneo, pero no se pudo subir la imagen. Podés agregarla editándolo.')}
        </p>
      )}

      {user &&
        (user.emailVerified ? (
          <PendingInvitations key={user.uid} user={user} />
        ) : (
          <VerifyEmailNotice email={user.email} />
        ))}

      {(!user || user.emailVerified) && (
        <section aria-label={t('Lista de torneos')} aria-busy={isLoading} aria-live="polite">
          {isLoading && <TournamentsSkeleton />}

          {!isLoading && !user && (
            <EmptyState
              icon={UserCircleIcon}
              title={t('Iniciá sesión para ver tus torneos')}
              description={t('Tus torneos y las invitaciones que recibas aparecen acá.')}
              action={{ label: t('Entrar'), href: '/login' }}
            />
          )}

          {!isLoading && user && myTournamentsInit === 'error' && (
            <div role="alert" className="rounded-lg border border-orange-200 bg-orange-50 p-4 text-sm text-orange-800">
              <p>{t('No se pudieron cargar tus torneos.')}</p>
              <Button type="button" variant="secondary" className="mt-3" onClick={() => loadMyTournaments(user.uid)}>
                {t('Reintentar')}
              </Button>
            </div>
          )}

          {!isLoading && user && myTournamentsInit === 'loaded' && myTournaments.length === 0 && (
            <EmptyState
              icon={TrophyIcon}
              title={t('Todavía no tenés torneos')}
              description={t(
                'Creá un torneo para organizar a tus jugadores, partidos y estadísticas, o esperá a que te inviten a uno.',
              )}
              action={{ label: t('Crear torneo'), onClick: () => setCreateOpen(true) }}
            />
          )}

          {!isLoading && user && myTournamentsInit === 'loaded' && myTournaments.length > 0 && (
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {myTournaments.map((item) => (
                <li key={item.tournament.id}>
                  <TournamentCard
                    item={item}
                    active={item.tournament.id === activeTournamentId}
                    onActivate={setActiveTournament}
                    onEdit={setEditing}
                    onDelete={setDeleting}
                    onLeave={setLeaving}
                    onLinkPlayer={handleLinkPlayer}
                    playerName={playerName(item.membership.playerId)}
                    nextMatch={nextMatchByTournament.get(item.tournament.id) ?? null}
                    unreadComments={unreadByTournament[item.tournament.id] ?? 0}
                    personalStats={personalStats}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title={t('Crear torneo')}>
        <TournamentForm
          submitLabel={t('Crear torneo')}
          submittingLabel={t('Creando...')}
          errorMessage={t('No se pudo crear el torneo. Intentá de nuevo.')}
          onCancel={() => setCreateOpen(false)}
          onSubmit={handleCreate}
        />
      </Modal>

      <Modal open={personalOpen} onClose={() => setPersonalOpen(false)} title={t('Crear mi historia personal')}>
        <PersonalTournamentForm onCancel={() => setPersonalOpen(false)} onSubmit={handleCreatePersonal} />
      </Modal>

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={t('Editar torneo')}>
        {editing && (
          <TournamentForm
            key={editing.tournament.id}
            initial={{ name: editing.tournament.name, description: editing.tournament.description }}
            initialPhotoUrl={editing.tournament.photoUrl}
            submitLabel={t('Guardar cambios')}
            submittingLabel={t('Guardando...')}
            errorMessage={t('No se pudo guardar el torneo. Intentá de nuevo.')}
            onCancel={() => setEditing(null)}
            onSubmit={handleEdit}
          />
        )}
      </Modal>

      <TournamentConfirmDialog
        open={deleting !== null}
        title={t('Eliminar torneo')}
        message={t(
          '¿Seguro que querés eliminar {{itemTournamentName}}? Nadie va a poder verlo ni editarlo, incluido vos.',
          {
            itemTournamentName: deleting?.tournament.name,
          },
        )}
        confirmLabel={t('Eliminar')}
        confirmingLabel={t('Eliminando...')}
        errorMessage={t('No se pudo eliminar el torneo. Intentá de nuevo.')}
        onCancel={() => setDeleting(null)}
        onConfirm={handleDelete}
      />

      <TournamentConfirmDialog
        open={leaving !== null}
        title={t('Abandonar torneo')}
        message={t(
          '¿Seguro que querés abandonar {{itemTournamentName}}? Vas a dejar de verlo y para volver te tienen que invitar de nuevo.',
          {
            itemTournamentName: leaving?.tournament.name,
          },
        )}
        confirmLabel={t('Abandonar')}
        confirmingLabel={t('Abandonando...')}
        errorMessage={t('No se pudo abandonar el torneo. Intentá de nuevo.')}
        onCancel={() => setLeaving(null)}
        onConfirm={handleLeave}
      />

      {user &&
        linking &&
        (linking.membership.role === 'MEMBER' ? (
          <LinkPlayerDialog
            key={linking.tournament.id}
            user={user}
            tournamentId={linking.tournament.id}
            onClose={() => setLinking(null)}
          />
        ) : (
          <AssignMyPlayerDialog key={linking.tournament.id} item={linking} onClose={() => setLinking(null)} />
        ))}
    </div>
  )
}
