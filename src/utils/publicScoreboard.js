export function playingPerformance(playerPoints, teamScore) {
  const points = Number(playerPoints) || 0
  const total = Number(teamScore) || 0
  if (total <= 0) {
    return null
  }

  return Math.round((points / total) * 100)
}

export function playerPointEvents(pointHistory = [], playerId) {
  return (pointHistory || []).filter((event) => String(event.playerId) === String(playerId))
}

export function playerRallyIndicators(pointHistory = [], playerId) {
  return (pointHistory || []).map((event) => (String(event.playerId) === String(playerId) ? 1 : 0))
}

export function pointGridSize(scoringConfig, filledCount = 0) {
  const configuredCap = Number(scoringConfig?.maximumPoints) || Number(scoringConfig?.pointsPerGame) || 0
  return Math.max(configuredCap, filledCount, 1)
}

export function teamResultLabel(scoreboard, team) {
  const status = scoreboard?.match?.status
  if (status === 'completed') {
    const winnerTeamId = scoreboard?.match?.winnerTeamId
    if (!winnerTeamId || !team?.id) {
      return 'RESULT: —'
    }
    return String(winnerTeamId) === String(team.id) ? 'RESULT: WIN' : 'RESULT: LOSS'
  }

  if (status === 'live') {
    return 'LIVE'
  }

  if (status === 'cancelled') {
    return 'CANCELLED'
  }

  return 'IN PROGRESS'
}

export function scoringRuleSummary(scoringConfig = {}) {
  const parts = []
  if (scoringConfig.bestOf) {
    parts.push(`Best of ${scoringConfig.bestOf}`)
  }
  parts.push('First to 15')
  parts.push('Set ends at 15')
  return parts.join(' · ')
}

export function winnerTeamName(scoreboard) {
  return teamNameById(scoreboard, scoreboard?.match?.winnerTeamId)
}

export function teamNameById(scoreboard, teamId) {
  if (!teamId) {
    return ''
  }
  if (String(teamId) === String(scoreboard?.teamA?.id)) {
    return scoreboard.teamA?.name || ''
  }
  if (String(teamId) === String(scoreboard?.teamB?.id)) {
    return scoreboard.teamB?.name || ''
  }
  return ''
}

export function teamWonMatch(scoreboard, team) {
  return (
    scoreboard?.match?.status === 'completed' &&
    Boolean(scoreboard?.match?.winnerTeamId) &&
    Boolean(team?.id) &&
    String(scoreboard.match.winnerTeamId) === String(team.id)
  )
}

export function currentSetWinnerTeamId(scoreboard) {
  const currentGame = scoreboard?.currentGame
  if (currentGame?.status !== 'completed' || !currentGame?.winnerTeamId) {
    return ''
  }
  return String(currentGame.winnerTeamId)
}

export function teamWonCurrentSet(scoreboard, team) {
  const winnerTeamId = currentSetWinnerTeamId(scoreboard)
  return Boolean(winnerTeamId) && Boolean(team?.id) && winnerTeamId === String(team.id)
}
