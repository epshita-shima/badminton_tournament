const CLOSED_STATUSES = ['ongoing', 'completed', 'cancelled']

function toDateOnly(value) {
  if (!value) {
    return ''
  }

  const match = String(value).match(/^(\d{4}-\d{2}-\d{2})/)
  return match ? match[1] : String(value)
}

function getLocalToday(today = new Date()) {
  return [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-')
}

export function isTournamentRegistrationOpen(tournament, today = new Date()) {
  if (!tournament || CLOSED_STATUSES.includes(tournament.status)) {
    return false
  }

  const todayValue = getLocalToday(today)
  const start = toDateOnly(tournament.registrationStartDate)
  const end = toDateOnly(tournament.registrationEndDate)

  if (start && todayValue < start) {
    return false
  }

  if (end && todayValue > end) {
    return false
  }

  return true
}

export function getRegistrationClosedReason(tournament) {
  if (!tournament) {
    return 'Select a tournament to continue.'
  }

  if (tournament.status === 'cancelled') {
    return 'Registration is closed because this tournament is cancelled.'
  }

  if (tournament.status === 'completed') {
    return 'Registration is closed because this tournament is completed.'
  }

  if (tournament.status === 'ongoing') {
    return 'Registration is closed because this tournament is already ongoing.'
  }

  const todayValue = getLocalToday()
  const start = toDateOnly(tournament.registrationStartDate)
  const end = toDateOnly(tournament.registrationEndDate)

  if (start && todayValue < start) {
    return `Registration opens on ${start}.`
  }

  if (end && todayValue > end) {
    return `Registration closed on ${end}.`
  }

  return 'Registration is not open for the selected tournament.'
}

export function playerOptionLabel(player) {
  return [player.name, player.employeeId, player.phone].filter(Boolean).join(' · ')
}

export function teamLabel(index) {
  if (index < 26) {
    return `Team ${String.fromCharCode(65 + index)}`
  }
  return `Team ${index + 1}`
}

export function createEmptyTeam(index) {
  return {
    id: `team-${Date.now()}-${index}-${Math.random().toString(16).slice(2)}`,
    label: teamLabel(index),
    name: '',
    players: [null, null],
    leaderIndex: null,
  }
}

export function relabelTeams(teams) {
  return teams.map((team, index) => ({
    ...team,
    label: teamLabel(index),
  }))
}

export function playerIdentity(player) {
  if (!player) {
    return ''
  }
  if (!player.staged) {
    return `id:${player.id}`
  }
  return `new:${(player.employeeId || player.phone || player.name).toLowerCase()}`
}

export function emptyRegistrationErrors(teamCount) {
  return {
    tournament: '',
    form: '',
    teams: Array.from({ length: teamCount }, () => ({ name: '', players: ['', ''], leader: '' })),
  }
}

function registeredTeamItems(existingTeams = []) {
  return existingTeams.filter((team) => !team.registrationStatus || team.registrationStatus === 'registered')
}

export function validateTeamRegistration({ tournament, teams, existingTeams = [], checkWindow = true }) {
  const errors = emptyRegistrationErrors(teams.length)
  let valid = true
  let message = ''

  function fail(nextMessage) {
    valid = false
    if (!message) {
      message = nextMessage
    }
  }

  if (!tournament) {
    errors.tournament = 'Please select a tournament.'
    fail(errors.tournament)
  } else if (!tournament.id) {
    errors.tournament = 'Please select a tournament.'
    fail(errors.tournament)
  } else if (checkWindow && !isTournamentRegistrationOpen(tournament)) {
    errors.tournament = getRegistrationClosedReason(tournament)
    fail(errors.tournament)
  }

  if (teams.length < 2) {
    errors.form = 'Register at least two teams.'
    fail(errors.form)
  }

  const registeredTeams = registeredTeamItems(existingTeams)
  const existingNames = new Set(registeredTeams.map((team) => String(team.name || '').trim().toLowerCase()).filter(Boolean))
  const existingPlayerIds = new Set(
    registeredTeams.flatMap((team) => (team.players || []).map((player) => String(player.id || player._id || '')).filter(Boolean)),
  )

  const nameCounts = new Map()
  teams.forEach((team) => {
    const key = team.name.trim().toLowerCase()
    if (key) {
      nameCounts.set(key, (nameCounts.get(key) || 0) + 1)
    }
  })

  const identityCounts = new Map()
  teams.forEach((team) => {
    team.players.forEach((player) => {
      const key = playerIdentity(player)
      if (key) {
        identityCounts.set(key, (identityCounts.get(key) || 0) + 1)
      }
    })
  })

  teams.forEach((team, index) => {
    const teamName = team.name.trim()
    const teamLabel = teamName || team.label

    if (!teamName) {
      errors.teams[index].name = 'Please enter a team name.'
      fail(errors.teams[index].name)
    } else if (nameCounts.get(teamName.toLowerCase()) > 1 || existingNames.has(teamName.toLowerCase())) {
      errors.teams[index].name = 'This team name already exists in this tournament.'
      fail(errors.teams[index].name)
    }

    const missingPlayers = team.players.some((player) => !player)
    if (missingPlayers) {
      errors.teams[index].players = team.players.map((player) =>
        player ? '' : `Please select two players for ${teamLabel}.`,
      )
      fail(`Please select two players for ${teamLabel}.`)
    }

    team.players.forEach((player, playerIndex) => {
      if (!player) {
        return
      }

      const duplicateInForm = identityCounts.get(playerIdentity(player)) > 1
      const duplicateInTournament = !player.staged && existingPlayerIds.has(String(player.id))
      if (duplicateInForm || duplicateInTournament) {
        errors.teams[index].players[playerIndex] = 'This player is already assigned to another team.'
        fail(errors.teams[index].players[playerIndex])
      }
    })

    if (team.players[0] && team.players[1] && playerIdentity(team.players[0]) === playerIdentity(team.players[1])) {
      errors.teams[index].players[0] = 'This player is already assigned to another team.'
      errors.teams[index].players[1] = 'This player is already assigned to another team.'
      fail(errors.teams[index].players[0])
    }

    if (team.leaderIndex !== 0 && team.leaderIndex !== 1) {
      errors.teams[index].leader = `Please select a team leader for ${teamLabel}.`
      fail(errors.teams[index].leader)
    } else if (!team.players[team.leaderIndex]) {
      errors.teams[index].leader = `Please select a team leader for ${teamLabel}.`
      fail(errors.teams[index].leader)
    }
  })

  return { valid, errors, message }
}

export function isRegistrationFormComplete(tournament, teams, existingTeams = []) {
  if (!tournament?.id || teams.length < 2) {
    return false
  }

  return validateTeamRegistration({
    tournament,
    teams,
    existingTeams,
    checkWindow: false,
  }).valid
}
