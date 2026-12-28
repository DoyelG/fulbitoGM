'use client'

import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { InvitationError, TournamentMemberError, uploadPlayerPhoto } from '@fulbito/firebase'
import type { SkillValue } from '@fulbito/types'
import { getGoalkeeping, getPositionLabel, isTournamentAdminRole, positionOptions } from '@fulbito/utils'
import Button from '@/components/Button'
import Modal from '@/components/Modal'
import SkillBadge from '@/components/SkillBadge'
import { useFirebaseAuth } from '@/contexts/FirebaseAuthContext'
import { useTournamentMembers } from '@/hooks/use-tournament-members'
import { getActiveTournamentId } from '@/store/active-tournament'
import { usePlayerStore, type PlayerLink } from '@/store/usePlayerStore'
import { selectActiveTournament, useTournamentStore } from '@/store/useTournamentStore'
import FormSection from './form/FormSection'
import PlayerLinkSection from './form/PlayerLinkSection'
import PlayerPhotoField from './form/PlayerPhotoField'
import PlayerSaveSummary, { type SummaryRow } from './form/PlayerSaveSummary'
import SkillSlider from './form/SkillSlider'
import StatusToggle from './form/StatusToggle'

type Props = {
  mode: 'create' | 'edit'
  playerId?: string
  embedded?: boolean
  onDone?: () => void
  onCancel?: () => void
}

const skillLabels = {
  physical: 'Físico',
  technical: 'Técnico',
  tactical: 'Táctico',
  psychological: 'Mental',
} as const

type SkillKey = keyof typeof skillLabels

const skillKeys = Object.keys(skillLabels) as SkillKey[]

type PlayerFormValues = {
  name: string
  position: string
  inactive: boolean
} & Record<SkillKey, number>

type OriginalPlayerData = PlayerFormValues & { goalkeeping: number }

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const fieldClassName =
  'mt-1 h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40'

const toLevel = (value: SkillValue | null | undefined, fallback: number) =>
  typeof value === 'number' ? Math.round(value) : fallback

const linkKey = (link: PlayerLink) =>
  link.kind === 'member'
    ? `member:${link.uid}`
    : link.kind === 'invite'
      ? `invite:${link.email.trim().toLowerCase()}`
      : 'none'

function linkErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof InvitationError || error instanceof TournamentMemberError) return error.message
  return fallback
}

export default function PlayerForm({ mode, playerId, embedded = false, onDone, onCancel }: Props) {
  const router = useRouter()
  const { t } = useTranslation()
  const statusLabel = useCallback((inactive: boolean) => (inactive ? t('Inactivo') : t('Activo')), [t])
  const photoStatusLabel = useCallback((photoUrl: string | null) => (photoUrl ? t('Con foto') : t('Sin foto')), [t])
  const { user } = useFirebaseAuth()
  const { players, addPlayer, updatePlayer, linkPlayer } = usePlayerStore()
  const activeTournamentId = useTournamentStore((state) => state.activeTournamentId)
  const activeRole = useTournamentStore(selectActiveTournament)?.membership.role
  const canLink = !embedded && isTournamentAdminRole(activeRole)
  const members = useTournamentMembers(canLink ? activeTournamentId : null)
  const [formData, setFormData] = useState<PlayerFormValues>({
    name: '',
    position: 'PLAYER',
    physical: 5,
    technical: 5,
    tactical: 5,
    psychological: 5,
    inactive: false,
  })
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [originalPhotoUrl, setOriginalPhotoUrl] = useState<string | null>(null)
  const [goalkeeping, setGoalkeeping] = useState(5)
  const [gkTouched, setGkTouched] = useState(false)
  const [linkDraft, setLinkDraft] = useState<PlayerLink | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [linkError, setLinkError] = useState<string | null>(null)
  const [createdPlayerId, setCreatedPlayerId] = useState<string | null>(null)
  const [originalData, setOriginalData] = useState<OriginalPlayerData | null>(null)

  useEffect(() => {
    if (mode !== 'edit' || !playerId || originalData) return
    const player = players.find(({ id }) => id === playerId)
    if (!player) return
    const defaultSkill = toLevel(player.skill, 5)
    const loadedFormData = {
      name: player.name,
      position: player.position,
      physical: toLevel(player.skills?.physical, defaultSkill),
      technical: toLevel(player.skills?.technical, defaultSkill),
      tactical: toLevel(player.skills?.tactical, defaultSkill),
      psychological: toLevel(player.skills?.psychological, defaultSkill),
      inactive: player.inactive ?? false,
    }
    setFormData(loadedFormData)
    setPhotoPreview(player.photoUrl ?? null)
    setOriginalPhotoUrl(player.photoUrl ?? null)
    const loadedGoalkeeping = getGoalkeeping(player)
    setGoalkeeping(loadedGoalkeeping)
    setGkTouched(player.goalkeeping != null)
    setOriginalData({ ...loadedFormData, goalkeeping: loadedGoalkeeping })
  }, [mode, playerId, players, originalData])

  const average = (formData.physical + formData.technical + formData.tactical + formData.psychological) / 4
  const gkValue = gkTouched ? goalkeeping : Math.round(average)
  const photoChanged = photoPreview !== originalPhotoUrl

  const currentLinkedUid =
    mode === 'edit' ? (members.find((member) => playerId && member.playerId === playerId)?.uid ?? null) : null
  const originalLink = useMemo<PlayerLink>(
    () => (currentLinkedUid ? { kind: 'member', uid: currentLinkedUid } : { kind: 'none' }),
    [currentLinkedUid],
  )
  const link = linkDraft ?? originalLink
  const linkChanged = canLink && linkKey(link) !== linkKey(originalLink)

  const inviteEmail = link.kind === 'invite' ? link.email.trim().toLowerCase() : ''
  const emailError = useMemo(() => {
    if (link.kind !== 'invite' || !inviteEmail) return null
    if (!EMAIL_PATTERN.test(inviteEmail)) return t('Ingresá un email válido.')
    if (members.some((member) => member.email === inviteEmail)) {
      return t('Ese email ya es miembro del torneo. Elegilo en "Miembro del torneo".')
    }
    return null
  }, [link.kind, inviteEmail, members, t])
  const linkIsValid =
    link.kind === 'none' || (link.kind === 'member' ? Boolean(link.uid) : Boolean(inviteEmail) && !emailError)

  const describeLink = useCallback(
    (target: PlayerLink) => {
      if (target.kind === 'member') {
        return members.find((member) => member.uid === target.uid)?.email ?? t('Miembro del torneo')
      }
      if (target.kind === 'invite') return t('Invitación a {{email}}', { email: target.email.trim().toLowerCase() })
      return t('Sin vincular')
    },
    [members, t],
  )
  const linkLabel = describeLink(link)

  const summaryRows = useMemo(() => {
    const before = <T,>(select: (original: OriginalPlayerData) => T) =>
      originalData ? String(select(originalData)) : undefined

    const fieldRows: SummaryRow[] = [
      { label: 'Nombre', before: before((original) => original.name), after: formData.name.trim() },
      {
        label: 'Posición',
        before: before((original) => t(getPositionLabel(original.position))),
        after: t(getPositionLabel(formData.position)),
      },
      ...skillKeys.map((skillKey) => ({
        label: skillLabels[skillKey],
        before: before((original) => original[skillKey]),
        after: String(formData[skillKey]),
      })),
      { label: 'Nivel de arquero', before: before((original) => original.goalkeeping), after: String(gkValue) },
      {
        label: 'Estado',
        before: before((original) => statusLabel(original.inactive)),
        after: statusLabel(formData.inactive),
      },
    ]

    const photoRow: SummaryRow = {
      label: 'Foto',
      before: before(() => photoStatusLabel(originalPhotoUrl)),
      after: photoStatusLabel(photoPreview),
      beforeImg: originalPhotoUrl,
      afterImg: photoPreview,
    }

    if (mode === 'create') {
      return [...fieldRows, ...(photoPreview ? [photoRow] : []), { label: 'Vínculo', after: linkLabel }]
    }
    const changedRows = fieldRows.filter((row) => row.before !== row.after)
    if (photoChanged) changedRows.push(photoRow)
    if (linkChanged) changedRows.push({ label: 'Vínculo', before: describeLink(originalLink), after: linkLabel })
    return changedRows
  }, [
    mode,
    originalData,
    formData,
    gkValue,
    originalPhotoUrl,
    photoPreview,
    photoChanged,
    linkChanged,
    describeLink,
    originalLink,
    linkLabel,
    statusLabel,
    photoStatusLabel,
    t,
  ])

  const canSubmit = linkIsValid && (mode === 'create' ? formData.name.trim().length > 0 : summaryRows.length > 0)
  const goToPlayers = () => {
    if (onDone) onDone()
    else router.push(mode === 'edit' && playerId ? `/players/${playerId}` : '/players')
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    setSaveError(null)
    if (embedded) {
      void savePlayer()
      return
    }
    setModalOpen(true)
  }

  const savePlayer = async () => {
    setSaving(true)
    setSaveError(null)
    let savedPlayerId: string
    try {
      let uploadedUrl: string | undefined
      if (photoFile) {
        const photoId = (mode === 'edit' && playerId) || createdPlayerId || crypto.randomUUID()
        uploadedUrl = await uploadPlayerPhoto(photoFile, getActiveTournamentId(), photoId)
      }

      const playerData = {
        name: formData.name.trim(),
        position: formData.position,
        skills: {
          physical: formData.physical,
          technical: formData.technical,
          tactical: formData.tactical,
          psychological: formData.psychological,
        },
        skill: average,
        goalkeeping: gkValue,
        inactive: formData.inactive,
      }

      if (mode === 'create' && createdPlayerId) {
        await updatePlayer(createdPlayerId, { ...playerData, ...(uploadedUrl ? { photoUrl: uploadedUrl } : {}) })
        savedPlayerId = createdPlayerId
      } else if (mode === 'create') {
        savedPlayerId = await addPlayer({ ...playerData, ...(uploadedUrl ? { photoUrl: uploadedUrl } : {}) })
        setCreatedPlayerId(savedPlayerId)
      } else if (playerId) {
        await updatePlayer(playerId, { ...playerData, ...(photoChanged ? { photoUrl: uploadedUrl ?? null } : {}) })
        savedPlayerId = playerId
      } else {
        return
      }
    } catch {
      setSaveError(t('No se pudo guardar el jugador. Intentá de nuevo.'))
      setSaving(false)
      return
    }

    if (linkChanged && user) {
      try {
        await linkPlayer(
          savedPlayerId,
          link.kind === 'invite' ? { kind: 'invite', email: inviteEmail } : link,
          user.uid,
          currentLinkedUid,
        )
      } catch (error) {
        setLinkError(linkErrorMessage(error, t('Intentá de nuevo desde la pantalla de miembros del torneo.')))
        setSaving(false)
        return
      }
    }

    setModalOpen(false)
    goToPlayers()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <FormSection id="player-data-title" title={t('Datos del jugador')}>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <PlayerPhotoField
            previewUrl={photoPreview}
            onSelect={(file) => {
              setPhotoFile(file)
              setPhotoPreview(URL.createObjectURL(file))
            }}
            onRemove={() => {
              setPhotoFile(null)
              setPhotoPreview(null)
            }}
          />
          <div className="grid flex-1 gap-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-900">
                {t('Nombre')}
              </label>
              <input
                type="text"
                id="name"
                required
                placeholder={t('Ej: Juan Pérez')}
                value={formData.name}
                onChange={(event) => setFormData({ ...formData, name: event.target.value })}
                className={fieldClassName}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
              <div>
                <label htmlFor="position" className="block text-sm font-medium text-gray-900">
                  {t('Posición')}
                </label>
                <select
                  id="position"
                  value={formData.position}
                  onChange={(event) => setFormData({ ...formData, position: event.target.value })}
                  className={fieldClassName}
                >
                  {positionOptions.map(({ value, label }) => (
                    <option key={value} value={value}>
                      {t(label)}
                    </option>
                  ))}
                </select>
              </div>
              <StatusToggle
                inactive={formData.inactive}
                onChange={(inactive) => setFormData({ ...formData, inactive })}
              />
            </div>
          </div>
        </div>
      </FormSection>

      <FormSection
        id="player-skills-title"
        title={t('Habilidades')}
        description={t('Se usan para armar equipos parejos.')}
      >
        <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
          {skillKeys.map((skillKey) => (
            <SkillSlider
              key={skillKey}
              id={`skill-${skillKey}`}
              label={t(skillLabels[skillKey])}
              value={formData[skillKey]}
              onChange={(value) => setFormData({ ...formData, [skillKey]: value })}
            />
          ))}
        </div>
        <div className="mt-6 grid gap-5 border-t border-gray-100 pt-5 sm:grid-cols-2">
          <div className="flex items-center justify-between gap-3 rounded-lg bg-gray-50 px-4 py-3" aria-live="polite">
            <span className="text-sm font-medium text-gray-900">{t('General (promedio)')}</span>
            <SkillBadge skill={average} />
          </div>
          <SkillSlider
            id="goalkeeping"
            label={t('Nivel de arquero')}
            value={gkValue}
            isGoalkeeper
            hint={gkTouched ? t('Valor fijado a mano.') : t('Sigue el promedio hasta que lo cambies.')}
            onChange={(value) => {
              setGkTouched(true)
              setGoalkeeping(value)
            }}
          />
        </div>
      </FormSection>

      {canLink && (
        <PlayerLinkSection
          value={link}
          onChange={setLinkDraft}
          members={members}
          currentUid={currentLinkedUid}
          emailError={emailError}
        />
      )}

      {embedded && saveError && (
        <p role="alert" className="text-sm text-orange-700">
          {saveError}
        </p>
      )}

      <div className="flex justify-end gap-3 pt-1">
        <Button
          type="button"
          variant="secondary"
          disabled={saving}
          onClick={() => {
            if (onCancel) onCancel()
            else if (mode === 'edit') router.back()
            else router.push('/players')
          }}
        >
          {t('Cancelar')}
        </Button>
        <Button type="submit" disabled={!canSubmit || saving}>
          {saving ? t('Guardando...') : mode === 'create' ? t('Guardar jugador') : t('Actualizar jugador')}
        </Button>
      </div>

      <Modal
        title={mode === 'edit' ? t('Actualizar datos') : t('Guardar datos')}
        open={modalOpen}
        onClose={() => {
          if (saving) return
          if (linkError) goToPlayers()
          setModalOpen(false)
        }}
      >
        <PlayerSaveSummary
          mode={mode}
          playerName={formData.name.trim()}
          rows={summaryRows}
          saving={saving}
          error={saveError}
          linkError={linkError}
          onCancel={() => setModalOpen(false)}
          onConfirm={savePlayer}
          onContinue={goToPlayers}
        />
      </Modal>
    </form>
  )
}
