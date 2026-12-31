export const ADMIN_ROLES = ['super_admin', 'tournament_admin']

export const ROLE_LABELS = {
  super_admin: 'Super Admin',
  tournament_admin: 'Tournament Admin',
  scorekeeper: 'Scorekeeper',
  viewer: 'Viewer',
}

export function canManageUsers(role) {
  return ADMIN_ROLES.includes(role)
}

export function canManageTournaments(role) {
  return ADMIN_ROLES.includes(role)
}

export function assignableRoles(actorRole) {
  if (actorRole === 'super_admin') {
    return ['super_admin', 'tournament_admin', 'scorekeeper', 'viewer']
  }

  if (actorRole === 'tournament_admin') {
    return ['tournament_admin', 'scorekeeper', 'viewer']
  }

  return []
}
