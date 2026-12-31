export function isSameMatchScoreboard(scoreboard, matchId) {
  return Boolean(scoreboard?.match?.id) && String(scoreboard.match.id) === String(matchId)
}

export function isPublicScoreboard(scoreboard) {
  return Boolean(scoreboard?.publicView)
}

export function shouldApplyScoreboard(current, next) {
  if (!next?.match?.id) {
    return false
  }

  if (!current?.match?.id) {
    return true
  }

  if (String(current.match.id) !== String(next.match.id)) {
    return true
  }

  if (current.publishedAt && next.publishedAt) {
    return new Date(next.publishedAt).getTime() >= new Date(current.publishedAt).getTime()
  }

  return true
}

export function shouldApplyRefetch(current, next, { socketRevision, revisionAtStart }) {
  if (socketRevision !== revisionAtStart) {
    return false
  }

  return shouldApplyScoreboard(current, next)
}
