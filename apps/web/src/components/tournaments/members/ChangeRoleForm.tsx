'use client'

import { Trans, useTranslation } from 'react-i18next'
import { useState, type FormEvent } from 'react'
import { TournamentMemberError } from '@fulbito/firebase'
import type { InvitationRole, TournamentMember } from '@fulbito/types'
import Button from '@/components/Button'
import { ASSIGNABLE_ROLES, TOURNAMENT_ROLE_HINTS } from '@fulbito/utils'
import { ROLE_LABELS } from '../tournament-roles'

type Props = {
  member: TournamentMember
  onSubmit: (role: InvitationRole) => Promise<void>
  onCancel: () => void
}

export default function ChangeRoleForm({ member, onSubmit, onCancel }: Props) {
  const { t } = useTranslation()
  const [role, setRole] = useState<InvitationRole>(member.role === 'ADMIN' ? 'ADMIN' : 'MEMBER')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await onSubmit(role)
    } catch (submitError) {
      setError(
        submitError instanceof TournamentMemberError
          ? t(submitError.message)
          : t('No se pudo cambiar el rol. Intentá de nuevo.'),
      )
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} aria-busy={submitting}>
      <p className="mb-3 text-sm text-gray-800">
        <Trans
          i18nKey="Elegí el rol de <strong>{{email}}</strong> en este torneo."
          values={{ email: member.email }}
          components={{ strong: <span className="font-medium" /> }}
        />
      </p>
      <label htmlFor="change-role" className="mb-1 block text-sm font-medium">
        {t('Rol')}
      </label>
      <select
        id="change-role"
        value={role}
        onChange={(event) => setRole(event.target.value as InvitationRole)}
        aria-describedby={error ? 'change-role-hint change-role-error' : 'change-role-hint'}
        className="h-10 w-full rounded border bg-white px-3 focus:outline-none focus:ring-2 focus:ring-primary/50"
      >
        {ASSIGNABLE_ROLES.map((option) => (
          <option key={option} value={option}>
            {t(ROLE_LABELS[option])}
          </option>
        ))}
      </select>
      <p id="change-role-hint" className="mt-2 text-sm text-gray-700">
        {t(TOURNAMENT_ROLE_HINTS[role])}
      </p>

      {error && (
        <p id="change-role-error" role="alert" className="mt-3 text-sm text-orange-700">
          {error}
        </p>
      )}

      <div className="mt-5 flex justify-end gap-3">
        <Button type="button" variant="secondary" onClick={onCancel}>
          {t('Cancelar')}
        </Button>
        <Button type="submit" disabled={submitting || role === member.role}>
          {submitting ? t('Guardando...') : t('Guardar')}
        </Button>
      </div>
    </form>
  )
}
