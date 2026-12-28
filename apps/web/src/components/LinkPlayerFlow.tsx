'use client'

import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FiAlertTriangle, FiCamera, FiCheckCircle, FiFilm, FiLink, FiUser } from 'react-icons/fi'
import type { Player } from '@fulbito/types'
import { TournamentPlayerRequestError, type LinkPlayerOutcome } from '@fulbito/firebase'
import { usePlayerStore } from '@/store/usePlayerStore'
import Button from './Button'
import LinkPlayerHero from './LinkPlayerHero'
import LinkPlayerStepDots from './LinkPlayerStepDots'
import PlayersGrid from './PlayersGrid'
import { fieldClassName } from '@/lib/field-styles'

export type LinkPlayerStep = 'question' | 'select' | 'newPlayer' | 'sent' | 'linked' | 'revert'

const benefits = [
  { icon: FiUser, text: 'Tener tu propio perfil de jugador' },
  { icon: FiFilm, text: 'Subir y borrar tus propios clips' },
  { icon: FiCamera, text: 'Cambiar tu foto, tu nombre y tu posición' },
]

export const linkPlayerStepTitles: Record<LinkPlayerStep, string> = {
  question: '¿Sos jugador también?',
  select: 'Vincular con un jugador',
  newPlayer: 'Vincular con un jugador',
  sent: 'Vincular con un jugador',
  linked: 'Vincular con un jugador',
  revert: 'Vincular con un jugador',
}

export type LinkPlayerRequest = { playerId: string } | { newPlayerName: string }

export type LinkPlayerActions = {
  send: (request: LinkPlayerRequest) => Promise<LinkPlayerOutcome>
  cancel: () => Promise<void>
  isPlayerUnavailable: (player: Player) => boolean
  linksDirectly: boolean
  reviewerDescription: string
}

type LinkPlayerFlowProps = {
  step: LinkPlayerStep
  onStepChange: (step: LinkPlayerStep) => void
  onAnswerNo: () => void
  onRequestSent: () => void
  onFinish: () => void
  onCancel?: () => void
  actions: LinkPlayerActions
}

function isKnownRequestError(error: unknown): error is Error {
  return error instanceof TournamentPlayerRequestError
}

export default function LinkPlayerFlow({
  step,
  onStepChange,
  onAnswerNo,
  onRequestSent,
  onFinish,
  onCancel,
  actions,
}: LinkPlayerFlowProps) {
  const { t } = useTranslation()
  const players = usePlayerStore((state) => state.players)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [playerQuery, setPlayerQuery] = useState('')
  const [newPlayerName, setNewPlayerName] = useState('')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSending, setIsSending] = useState(false)
  const { send, cancel, isPlayerUnavailable, linksDirectly, reviewerDescription } = actions
  const submitLabel = linksDirectly ? t('Vincular') : t('Enviar solicitud')

  const sendRequest = async (request: LinkPlayerRequest) => {
    setIsSending(true)
    setErrorMessage(null)
    try {
      const outcome = await send(request)
      onRequestSent()
      onStepChange(outcome === 'linked' ? 'linked' : 'sent')
    } catch (error) {
      setErrorMessage(
        isKnownRequestError(error) ? t(error.message) : t('No se pudo vincular el jugador. Probá de nuevo más tarde.'),
      )
    } finally {
      setIsSending(false)
    }
  }

  const revertRequest = async () => {
    setIsSending(true)
    setErrorMessage(null)
    try {
      await cancel()
      onStepChange('select')
    } catch (error) {
      setErrorMessage(
        isKnownRequestError(error)
          ? t(error.message)
          : t('No se pudo revertir la solicitud. Probá de nuevo más tarde.'),
      )
    } finally {
      setIsSending(false)
    }
  }

  const goToStep = (nextStep: LinkPlayerStep) => {
    setErrorMessage(null)
    onStepChange(nextStep)
  }

  const errorAlert = errorMessage && (
    <p role="alert" className="mt-3 text-sm text-orange-700">
      {errorMessage}
    </p>
  )

  if (step === 'question') {
    return (
      <div>
        <LinkPlayerStepDots current={1} total={3} />
        <LinkPlayerHero
          icon={FiLink}
          title={t('¿Sos jugador también?')}
          description={t('Si jugás en los partidos, vinculá tu usuario con tu jugador.')}
        />
        <ul className="mt-6 space-y-2">
          {benefits.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 rounded-xl bg-gray-50 px-3 py-2.5 text-sm text-gray-900">
              <span
                aria-hidden
                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"
              >
                <Icon />
              </span>
              {t(text)}
            </li>
          ))}
        </ul>
        <div className="mt-6 flex justify-center gap-3">
          <Button type="button" variant="secondary" block onClick={onAnswerNo}>
            {t('Ahora no')}
          </Button>
          <Button type="button" block onClick={() => goToStep('select')}>
            {t('Sí, soy jugador')}
          </Button>
        </div>
      </div>
    )
  }

  if (step === 'select') {
    const selectedPlayerId = [...selectedIds][0]
    const linkablePlayers = players.filter((player) => !player.inactive && !isPlayerUnavailable(player))
    const normalizedQuery = playerQuery.trim().toLowerCase()
    const visiblePlayers = linkablePlayers.filter((player) => player.name.toLowerCase().includes(normalizedQuery))
    return (
      <div>
        <LinkPlayerStepDots current={2} total={3} />
        {linkablePlayers.length > 0 && (
          <input
            type="text"
            value={playerQuery}
            onChange={(event) => setPlayerQuery(event.target.value)}
            placeholder={t('Buscar jugadores por nombre...')}
            aria-label={t('Buscar jugadores por nombre')}
            className={`${fieldClassName} mb-3`}
          />
        )}
        <PlayersGrid
          visiblePlayers={visiblePlayers}
          availablePlayers={linkablePlayers}
          selected={selectedIds}
          toggleSelect={(playerId) => setSelectedIds(new Set([playerId]))}
          isMultiSelector={false}
          columnsClassName="sm:grid-cols-2 md:grid-cols-3"
          embedded
          maxHeight="40vh"
        />
        <p className="mt-4 text-sm text-gray-800">
          {t('¿No encontrás tu nombre?')}{' '}
          <button
            type="button"
            onClick={() => goToStep('newPlayer')}
            className="rounded font-medium text-primary hover:underline focus:outline-none focus:ring-2 focus:ring-primary"
          >
            {linksDirectly ? t('Crear un jugador nuevo') : t('Solicitar un jugador nuevo')}
          </button>
        </p>
        {errorAlert}
        <div className="mt-6 flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={() => (onCancel ? onCancel() : goToStep('question'))}>
            {onCancel ? t('Cancelar') : t('Volver')}
          </Button>
          <Button
            type="button"
            disabled={!selectedPlayerId || isSending}
            onClick={() => sendRequest({ playerId: selectedPlayerId })}
          >
            {submitLabel}
          </Button>
        </div>
      </div>
    )
  }

  if (step === 'newPlayer') {
    const trimmedName = newPlayerName.trim()
    return (
      <div>
        <LinkPlayerStepDots current={2} total={3} />
        <label htmlFor="new-player-name" className="mb-2 block font-medium">
          {t('Escribí el nombre que querés tener')}
        </label>
        <input
          id="new-player-name"
          type="text"
          value={newPlayerName}
          onChange={(e) => setNewPlayerName(e.target.value)}
          className={fieldClassName}
          placeholder={t('Tu nombre')}
        />
        {errorAlert}
        <div className="mt-6 flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={() => goToStep('select')}>
            {t('Volver')}
          </Button>
          <Button
            type="button"
            disabled={!trimmedName || isSending}
            onClick={() => sendRequest({ newPlayerName: trimmedName })}
          >
            {submitLabel}
          </Button>
        </div>
      </div>
    )
  }

  if (step === 'revert') {
    return (
      <div>
        <LinkPlayerHero
          icon={FiAlertTriangle}
          tone="danger"
          title={t('¿Revertir la solicitud?')}
          description={t('Se va a cancelar y los organizadores ya no la van a ver.')}
        />
        {errorAlert}
        <div className="mt-6 flex justify-center gap-3">
          <Button type="button" variant="secondary" block onClick={() => goToStep('sent')}>
            {t('Volver')}
          </Button>
          <Button type="button" variant="danger" block disabled={isSending} onClick={revertRequest}>
            {t('Sí, revertir')}
          </Button>
        </div>
      </div>
    )
  }

  if (step === 'linked') {
    return (
      <div>
        <LinkPlayerStepDots current={3} total={3} />
        <LinkPlayerHero
          icon={FiCheckCircle}
          tone="success"
          title={t('Ya estás vinculado')}
          description={t('Ahora podés editar tu jugador desde tu perfil.')}
        />
        <div className="mt-6 flex justify-center">
          <Button type="button" block onClick={onFinish}>
            {t('Cerrar')}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <LinkPlayerStepDots current={3} total={3} />
      <LinkPlayerHero
        icon={FiCheckCircle}
        tone="success"
        title={t('Solicitud enviada')}
        description={reviewerDescription}
      />
      <div className="mt-6 flex justify-center gap-3">
        <Button type="button" variant="dangerousSecondary" block onClick={() => goToStep('revert')}>
          {t('Revertir solicitud')}
        </Button>
        <Button type="button" block onClick={onFinish}>
          {t('Cerrar')}
        </Button>
      </div>
    </div>
  )
}
