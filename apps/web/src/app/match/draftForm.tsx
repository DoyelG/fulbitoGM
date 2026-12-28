'use client'

import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useRouter } from 'next/navigation'
import type { MatchInput, MatchLocation, MatchType, PitchPosition } from '@fulbito/types'
import { buildMatchSchedule, onlyFinalMatches, withPitchPositions } from '@fulbito/utils'
import type { Player } from '@/store/usePlayerStore'
import { useMatchStore } from '@/store/useMatchStore'
import { useCanManageTournament } from '@/hooks/use-can-manage-tournament'
import {
  buildPlayedBeforeSet,
  computeLeastAssignedPoolIds,
  getEligiblePlayerIds,
  getShirtDutiesByPlayerId,
} from '@/lib/shirtDuty'
import type { PlayerInfo } from '@/lib/teamUtils'
import Button from '@/components/Button'
import MatchTypeSwitch from '@/components/MatchTypeSwitch'
import TimeField from '@/components/TimeField'
import AddressPicker from '@/components/AddressPicker'
import { FaDice } from 'react-icons/fa'
import Chevron from '../shared/Icons/Chevron'
import { fieldClassName, selectClassName, textareaClassName } from '@/lib/field-styles'

export type DraftForm = {
  date: string
  hour: number | null
  name: string
  location: MatchLocation | null
  description: string
}

type Props = {
  positions: Record<string, PitchPosition>
  teamAPlayers: PlayerInfo[]
  teamBPlayers: PlayerInfo[]
  matchType: MatchType
  players: Player[]
  isFriendly: boolean
  onFriendlyToggle: () => void
  draft: DraftForm
  onDraftChange: (changes: Partial<DraftForm>) => void
}

function pickRandomId(pool: PlayerInfo[]): string | null {
  if (pool.length === 0) return null
  return pool[Math.floor(Math.random() * pool.length)].id
}

export default function CreateDraftForm({
  positions,
  teamAPlayers,
  teamBPlayers,
  matchType,
  players,
  isFriendly,
  onFriendlyToggle,
  draft,
  onDraftChange,
}: Props) {
  const { t } = useTranslation()
  const router = useRouter()
  const canManage = useCanManageTournament()
  const { matches, addMatch } = useMatchStore()

  const [isCreatingDraft, setIsCreatingDraft] = useState(false)

  const finalMatches = useMemo(() => onlyFinalMatches(matches), [matches])
  const playedBefore = useMemo(() => buildPlayedBeforeSet(finalMatches), [finalMatches])
  const dutiesById = useMemo(() => getShirtDutiesByPlayerId(finalMatches), [finalMatches])

  const teamPlayers = useMemo(() => [...teamAPlayers, ...teamBPlayers], [teamAPlayers, teamBPlayers])

  const dutyPool: PlayerInfo[] = useMemo(() => {
    const consideredIds = getEligiblePlayerIds(
      teamPlayers.map((player) => player.id),
      playedBefore,
    )
    const { poolIds } = computeLeastAssignedPoolIds(consideredIds, dutiesById)
    return teamPlayers.filter((player) => poolIds.includes(player.id))
  }, [teamPlayers, playedBefore, dutiesById])

  const [shirtsResponsibleId, setShirtsResponsibleId] = useState<string | null>(() => pickRandomId(dutyPool))

  const eligibleExists = teamPlayers.some((player) => playedBefore.has(player.id))

  const playerName = (playerId: string) => players.find((player) => player.id === playerId)?.name ?? '—'

  const getShirtsResponsibleLabel = () => {
    if (shirtsResponsibleId) return playerName(shirtsResponsibleId)
    if (dutyPool.length === 0) return t('Seleccione jugadores y genere equipos')
    return t('{{name}} (entre {{count}} con menos asignaciones)', {
      name: playerName(dutyPool[0].id),
      count: dutyPool.length,
    })
  }

  const toMatchPlayer = (player: PlayerInfo) => ({ id: player.id, name: player.name, goals: 0, performance: 0 })

  const createDraft = async () => {
    if (isCreatingDraft) return
    setIsCreatingDraft(true)
    try {
      const newMatch: MatchInput = {
        ...buildMatchSchedule(draft.date, draft.hour),
        type: matchType,
        location: draft.location || undefined,
        status: 'draft',
        teamAScore: 0,
        teamBScore: 0,
        teamA: withPitchPositions(teamAPlayers.map(toMatchPlayer), positions),
        teamB: withPitchPositions(teamBPlayers.map(toMatchPlayer), positions),
        name: draft.name.trim() || undefined,
        shirtsResponsibleId: shirtsResponsibleId ?? null,
        description: draft.description.trim() || undefined,
        mvpId: null,
        isFriendly,
      }
      const matchId = await addMatch(newMatch)
      router.push(`/history/${matchId}`)
    } catch (error) {
      console.error(error)
      alert(t('Error al crear el partido'))
    } finally {
      setIsCreatingDraft(false)
    }
  }

  return (
    <>
      <div className="pt-4">
        <div className="flex flex-col md:flex-row gap-3 md:items-center">
          <div className="text-sm">
            <div className="font-semibold">{t('Encargado de camisetas')}</div>
            <div className="text-black">{getShirtsResponsibleLabel()}</div>
          </div>
          <div className="flex-1">
            <div className="relative">
              <select
                aria-label={t('Encargado de camisetas')}
                className={selectClassName}
                value={shirtsResponsibleId ?? ''}
                onChange={(event) => setShirtsResponsibleId(event.target.value || null)}
              >
                <option value="">{t('(aleatorio entre elegibles con menos asignaciones)')}</option>
                {teamPlayers.map((player) => {
                  const isNew = eligibleExists && !playedBefore.has(player.id)
                  return (
                    <option key={player.id} value={player.id} disabled={isNew}>
                      {player.name} (#{dutiesById.get(player.id) ?? 0}){isNew ? ` ${t('— nuevo')}` : ''}
                    </option>
                  )
                })}
              </select>
              <Chevron select />
            </div>
          </div>
          <div>
            <Button
              variant="soft"
              className="h-10 whitespace-nowrap"
              onClick={() => setShirtsResponsibleId((currentId) => pickRandomId(dutyPool) ?? currentId)}
            >
              <FaDice size={18} aria-hidden="true" />
              {t('Elegir aleatorio')}
            </Button>
          </div>
        </div>
        <div className="py-2">
          <label htmlFor="match-description" className="block text-sm font-semibold mb-1">
            {t('Crónica')}
          </label>
          <textarea
            id="match-description"
            value={draft.description}
            onChange={(event) => onDraftChange({ description: event.target.value })}
            placeholder={t('Escribí la crónica del partido')}
            className={textareaClassName}
          />
        </div>
      </div>

      {canManage && (
        <div className="mt-6 border-t border-gray-200 pt-4">
          <h4 className="font-semibold mb-3">{t('Crear partido')}</h4>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:items-end lg:grid-cols-[auto_auto_minmax(0,2fr)_minmax(0,1.5fr)_auto_auto]">
            <div>
              <label htmlFor="draft-date" className="block text-sm mb-1">
                {t('Fecha')}
              </label>
              <input
                id="draft-date"
                type="date"
                value={draft.date}
                onChange={(event) => onDraftChange({ date: event.target.value })}
                className={fieldClassName}
              />
            </div>
            <TimeField
              id="draft-hour"
              value={draft.hour}
              onChange={(hour) => onDraftChange({ hour })}
              labelClassName="block text-sm"
            />
            <div>
              <label htmlFor="draft-location" className="block text-sm mb-1">
                {t('Cancha')}
              </label>
              <AddressPicker
                id="draft-location"
                value={draft.location}
                onChange={(location) => onDraftChange({ location })}
              />
            </div>
            <div>
              <label htmlFor="draft-name" className="block text-sm mb-1">
                {t('Nombre (opcional)')}
              </label>
              <input
                id="draft-name"
                type="text"
                value={draft.name}
                onChange={(event) => onDraftChange({ name: event.target.value })}
                placeholder={t('Ej: Partido del miércoles')}
                className={fieldClassName}
              />
            </div>
            <MatchTypeSwitch isFriendly={isFriendly} onToggle={onFriendlyToggle} />
            <Button
              onClick={createDraft}
              disabled={isCreatingDraft}
              className="h-10 w-full sm:col-span-2 lg:col-span-1 lg:w-auto whitespace-nowrap"
            >
              {isCreatingDraft ? t('Creando...') : t('Crear partido')}
            </Button>
          </div>
          <p className="mt-2 text-xs text-gray-500">
            {t('Se guarda como borrador en el historial. Más tarde podés completar el resultado.')}
          </p>
        </div>
      )}
    </>
  )
}
