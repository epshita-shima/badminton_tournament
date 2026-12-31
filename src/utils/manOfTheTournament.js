export function manOfTheTournamentPlayerPath(playerId) {
  return `/players/${playerId}`
}

export function manOfTheTournamentTitle(award) {
  if (!award || award.awardState === 'empty') {
    return ''
  }

  if (award.awardState !== 'final') {
    return award.isTie ? 'CURRENT TOP SCORERS' : 'CURRENT TOP SCORER'
  }

  return award.isTie ? 'JOINT MAN OF THE TOURNAMENT' : 'MAN OF THE TOURNAMENT'
}

export function manOfTheTournamentEmptyCopy(award) {
  if (award?.tournamentStatus === 'completed') {
    return {
      title: 'No Man of the Tournament',
      description: 'No valid individual points were recorded for this tournament.',
    }
  }

  return {
    title: 'No current top scorer yet',
    description: 'Individual points will appear here after valid scoring events are recorded.',
  }
}
