import type { InvitationRole } from '@fulbito/types'
import { ASSIGNABLE_ROLES, TOURNAMENT_ROLE_HINTS, TOURNAMENT_ROLE_LABELS } from '@fulbito/utils'
import type { TFunction } from 'i18next'

import type { Option } from './option-list'

export function getRoleOptions(t: TFunction): Option<InvitationRole>[] {
  return ASSIGNABLE_ROLES.map((role) => ({
    value: role,
    label: t(TOURNAMENT_ROLE_LABELS[role]),
    description: t(TOURNAMENT_ROLE_HINTS[role]),
  }))
}
