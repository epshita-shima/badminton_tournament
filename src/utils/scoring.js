export function createClientEventId() {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID()
  }

  return `evt-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export function leadingLabel(scoreboard) {
  if (!scoreboard) return ''
  if (scoreboard.teamA?.currentScore === scoreboard.teamB?.currentScore) {
    return 'Scores are level'
  }
  return scoreboard.teamA?.leading
    ? `${scoreboard.teamA.name} is leading`
    : `${scoreboard.teamB?.name || 'Team B'} is leading`
}

export function canOpenLiveScoring(user, match) {
  if (!user || !match) return false
  if (['super_admin', 'tournament_admin', 'scorekeeper'].includes(user.role)) return true
  return false
}

const SET_STATUS_LABELS = {
  pending: 'Pending',
  ready: 'Ready',
  live: 'Live',
  completed: 'Completed',
  not_required: 'Not required',
}

export function formatSetNumber(gameNumber) {
  return `Set ${String(gameNumber).padStart(2, '0')}`
}

export function setStatusLabel(status) {
  return SET_STATUS_LABELS[status] || 'Pending'
}

export function setDisplayStatus(game) {
  if (game?.autoAwarded) {
    return 'Auto-awarded (15–0)'
  }
  return setStatusLabel(game?.status)
}

export function currentSetStatusLabel(status) {
  if (status === 'completed') {
    return 'Set Completed'
  }
  return setStatusLabel(status)
}

export function formatMatchSlot(seriesMatchNumber) {
  return `Match ${String(seriesMatchNumber).padStart(2, '0')}`
}

export function seriesStatusLabel(status) {
  if (status === 'in_progress') return 'In Progress'
  if (status === 'completed') return 'Completed'
  if (status === 'scheduled') return 'Scheduled'
  return status || 'Scheduled'
}

export function setResultLine(game, teamAName = 'Team A', teamBName = 'Team B') {
  if (game?.autoAwarded) {
    return `${formatSetNumber(game.gameNumber)}: Auto-awarded (15–0)`
  }
  const winnerLabel =
    game.status === 'completed' && game.winnerName
      ? ` — ${game.winnerName} Won`
      : ` — ${setStatusLabel(game.status)}`
  return `${formatSetNumber(game.gameNumber)}: ${teamAName} ${game.teamAScore ?? 0}–${game.teamBScore ?? 0} ${teamBName}${winnerLabel}`
}

export function setScoreLines(games = [], teamAName = 'Team A', teamBName = 'Team B') {
  if (!games.length) return 'No sets scheduled'
  return games.map((game) => setResultLine(game, teamAName, teamBName))
}

export function completedSetCount(scoreboard) {
  return (scoreboard?.games || []).filter((game) => game.status === 'completed').length
}

export function matchPointsForTeam(scoreboard, teamId) {
  if (scoreboard?.match?.status !== 'completed' || !teamId) {
    return 0
  }
  if (String(teamId) === String(scoreboard.teamA?.id)) {
    return scoreboard.match.teamAMatchPoints ?? (String(scoreboard.match.winnerTeamId) === String(teamId) ? 3 : 0)
  }
  if (String(teamId) === String(scoreboard.teamB?.id)) {
    return scoreboard.match.teamBMatchPoints ?? (String(scoreboard.match.winnerTeamId) === String(teamId) ? 3 : 0)
  }
  return 0
}

export function matchWinnerName(scoreboard) {
  const winnerTeamId = scoreboard?.match?.winnerTeamId
  if (!winnerTeamId) {
    return ''
  }
  if (String(winnerTeamId) === String(scoreboard.teamA?.id)) {
    return scoreboard.teamA?.name || 'Team A'
  }
  if (String(winnerTeamId) === String(scoreboard.teamB?.id)) {
    return scoreboard.teamB?.name || 'Team B'
  }
  return ''
}

export function gameScoreLine(games = []) {
  if (!games.length) return 'No sets scheduled'
  return games
    .map((game) => `${formatSetNumber(game.gameNumber)} ${game.teamAScore}–${game.teamBScore}`)
    .join(' · ')
}
