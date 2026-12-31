export const TOURNAMENT_STATUSES = ['draft', 'upcoming', 'ongoing', 'completed', 'cancelled']

export const TOURNAMENT_STATUS_LABELS = {
  draft: 'Draft',
  upcoming: 'Upcoming',
  registration: 'Upcoming',
  ongoing: 'Ongoing',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

export const DEFAULT_SCORING_CONFIG = {
  bestOf: 3,
  pointsPerGame: 15,
  winBy: 1,
  winByTwo: false,
  maximumPoints: 15,
  scoringSystem: 'rally_point',
}

export const STATUS_TRANSITIONS = {
  draft: ['upcoming', 'cancelled'],
  upcoming: ['ongoing', 'cancelled'],
  registration: ['upcoming', 'ongoing', 'cancelled'],
  ongoing: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
}

export function isReadOnlyTournament(status) {
  return status === 'completed' || status === 'cancelled'
}

export function tournamentToForm(tournament) {
  return {
    name: tournament.name || '',
    description: tournament.description || '',
    bannerUrl: tournament.bannerUrl || '',
    organizer: tournament.organizer || '',
    venue: tournament.venue || '',
    tournamentDate: String(tournament.tournamentDate || '').slice(0, 10),
    registrationStartDate: String(tournament.registrationStartDate || '').slice(0, 10),
    registrationEndDate: String(tournament.registrationEndDate || '').slice(0, 10),
    scoringConfig: { ...DEFAULT_SCORING_CONFIG, ...tournament.scoringConfig },
    assignedAdminIds: tournament.assignedAdminIds || [],
  }
}
