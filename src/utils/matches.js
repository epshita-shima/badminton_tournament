export const MATCH_STATUSES = ['scheduled', 'ready', 'live', 'completed', 'cancelled']

export const MATCH_STATUS_LABELS = {
  scheduled: 'Scheduled',
  ready: 'Ready',
  live: 'Live',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

export const MATCH_STATUS_FILTERS = [
  { value: '', label: 'All Matches' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'ready', label: 'Ready' },
  { value: 'live', label: 'Live' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

export function canEditMatch(match) {
  return Boolean(match) && !['completed', 'cancelled'].includes(match.status)
}

export function isMatchScheduleLocked(match) {
  return !canEditMatch(match) || match.status === 'live' || Boolean(match?.startedAt)
}

export function canAssignMatch(match) {
  return Boolean(match) && ['scheduled', 'ready'].includes(match.status) && !match.startedAt
}

export function matchCourtLabel(match) {
  if (match?.court?.name) {
    return match.court.code ? `${match.court.name} · ${match.court.code}` : match.court.name
  }
  return '—'
}

export function matchScorekeeperLabel(match) {
  return match?.assignedScorekeeper?.name || '—'
}

export function matchOptionLabel(match) {
  const teams = `${match.teamA?.name || 'Team A'} vs ${match.teamB?.name || 'Team B'}`
  return `${match.matchCode} · ${teams}`
}

export function teamLeaderName(team) {
  if (!team?.leaderPlayerId) {
    return '—'
  }

  return team.players?.find((player) => String(player.id) === String(team.leaderPlayerId))?.name || '—'
}

export function teamOptionLabel(team) {
  const players = (team.players || []).map((player) => player.name).filter(Boolean).join(' · ')
  return players ? `${team.name} · ${players}` : team.name
}
