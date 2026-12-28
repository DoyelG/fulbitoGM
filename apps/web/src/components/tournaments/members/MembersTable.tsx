'use client'

import { useTranslation } from 'react-i18next'
import type { ReactNode } from 'react'
import Link from 'next/link'
import { FiLink, FiShield, FiTrash2 } from 'react-icons/fi'
import type { TournamentMember, TournamentRole } from '@fulbito/types'
import { canChangeMemberRole, canRemoveMember, isTournamentAdminRole } from '@fulbito/utils'
import Tooltip from '@/components/Tooltip'
import { ROLE_LABELS, ROLE_STYLES } from '../tournament-roles'

type Props = {
  members: TournamentMember[]
  currentUid: string
  currentRole: TournamentRole
  playerNameById: Map<string, string>
  onOpenPlayer: () => void
  onAssignPlayer: (member: TournamentMember) => void
  onChangeRole: (member: TournamentMember) => void
  onRemove: (member: TournamentMember) => void
}

const headerClassName = 'px-4 py-3 text-left text-sm font-semibold text-gray-700'

function IconButton({
  label,
  variant,
  onClick,
  children,
}: {
  label: string
  variant: 'primary' | 'danger'
  onClick: () => void
  children: ReactNode
}) {
  const hover =
    variant === 'danger' ? 'hover:text-orange-700 hover:bg-orange-50' : 'hover:text-primary hover:bg-primary/10'
  return (
    <Tooltip label={label} position="bottom" variant={variant}>
      <button
        type="button"
        aria-label={label}
        onClick={onClick}
        className={`flex h-9 w-9 items-center justify-center rounded-md text-gray-600 transition-colors focus-visible:outline-2 focus-visible:outline-primary ${hover}`}
      >
        {children}
      </button>
    </Tooltip>
  )
}

export default function MembersTable({
  members,
  currentUid,
  currentRole,
  playerNameById,
  onOpenPlayer,
  onAssignPlayer,
  onChangeRole,
  onRemove,
}: Props) {
  const { t } = useTranslation()
  const canManage = isTournamentAdminRole(currentRole)

  return (
    <div className="overflow-hidden rounded-lg bg-white shadow-md">
      <div className="overflow-x-auto">
        <table className="min-w-full table-auto">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className={headerClassName}>
                {t('Mail')}
              </th>
              <th scope="col" className={headerClassName}>
                {t('Rol')}
              </th>
              <th scope="col" className={headerClassName}>
                {t('Jugador')}
              </th>
              {canManage && (
                <th scope="col" className={`${headerClassName} text-right`}>
                  {t('Acciones')}
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {members.map((member) => {
              const playerName = member.playerId ? playerNameById.get(member.playerId) : undefined
              const isMe = member.uid === currentUid
              return (
                <tr key={member.uid} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-900">
                    {member.email}
                    {isMe && <span className="text-gray-700"> {t('(vos)')}</span>}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${ROLE_STYLES[member.role]}`}
                    >
                      {t(ROLE_LABELS[member.role])}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {member.playerId && playerName ? (
                      <Link
                        href={`/players/${member.playerId}`}
                        onClick={onOpenPlayer}
                        className="rounded font-medium text-primary hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        {playerName}
                      </Link>
                    ) : (
                      <span className="text-gray-700">{t('Sin jugador')}</span>
                    )}
                  </td>
                  {canManage && (
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <IconButton
                          label={t('Cambiar el jugador de {{email}}', { email: member.email })}
                          variant="primary"
                          onClick={() => onAssignPlayer(member)}
                        >
                          <FiLink size={17} aria-hidden />
                        </IconButton>
                        {canChangeMemberRole(currentRole, member.role) && (
                          <IconButton
                            label={t('Cambiar el rol de {{email}}', { email: member.email })}
                            variant="primary"
                            onClick={() => onChangeRole(member)}
                          >
                            <FiShield size={17} aria-hidden />
                          </IconButton>
                        )}
                        {!isMe && canRemoveMember(currentRole, member.role) && (
                          <IconButton
                            label={t('Eliminar a {{email}}', { email: member.email })}
                            variant="danger"
                            onClick={() => onRemove(member)}
                          >
                            <FiTrash2 size={17} aria-hidden />
                          </IconButton>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
