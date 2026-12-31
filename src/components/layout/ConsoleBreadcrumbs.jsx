import { useLocation } from 'react-router-dom'
import { Breadcrumbs } from './Breadcrumbs.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { useGetTournamentQuery } from '../../features/tournaments/tournamentApi.js'
import { useGetPlayerQuery } from '../../features/players/playerApi.js'
import { useGetTeamQuery } from '../../features/teams/teamApi.js'
import { useGetMatchQuery } from '../../features/matches/matchApi.js'
import { buildConsoleBreadcrumbs, getRouteEntityIds } from '../../utils/navigationMeta.js'

function entityState(query, label) {
  return {
    loading: Boolean(query.isLoading || query.isFetching) && !label,
    label: label || '',
  }
}

export function ConsoleBreadcrumbs() {
  const location = useLocation()
  const { user } = useAuth()
  const ids = getRouteEntityIds(location.pathname)
  const tournamentQuery = useGetTournamentQuery(ids.tournamentId, { skip: !ids.tournamentId })
  const playerQuery = useGetPlayerQuery(ids.playerId, { skip: !ids.playerId })
  const teamQuery = useGetTeamQuery(ids.teamId, { skip: !ids.teamId })
  const matchQuery = useGetMatchQuery(ids.matchId, { skip: !ids.matchId })

  const items = buildConsoleBreadcrumbs(location.pathname, user?.role, {
    tournament: entityState(tournamentQuery, tournamentQuery.data?.tournament?.name),
    player: entityState(playerQuery, playerQuery.data?.player?.name),
    team: entityState(teamQuery, teamQuery.data?.team?.name),
    match: entityState(matchQuery, matchQuery.data?.match?.matchCode),
  })

  return <Breadcrumbs items={items} />
}
