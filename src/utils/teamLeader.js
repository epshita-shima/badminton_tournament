export function isTeamLeader(team, player) {
  if (!team?.leaderPlayerId || !player?.id) {
    return false
  }
  return String(team.leaderPlayerId) === String(player.id)
}

export function leaderIndexForTeam(team) {
  const index = (team?.players || []).findIndex((player) => isTeamLeader(team, player))
  return index === 0 || index === 1 ? index : null
}

export function leaderRequestFields(players = [], leaderIndex) {
  if (leaderIndex !== 0 && leaderIndex !== 1) {
    return {}
  }

  const leader = players[leaderIndex]
  const fields = { leaderIndex }
  if (leader && !leader.staged && leader.id) {
    fields.leaderPlayerId = leader.id
  }
  return fields
}
