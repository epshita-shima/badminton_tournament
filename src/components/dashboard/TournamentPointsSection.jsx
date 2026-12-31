import { useMemo, useState } from 'react'
import { Card } from '../common/Card.jsx'
import { EmptyState } from '../common/EmptyState.jsx'
import { SearchSelect } from '../common/SearchSelect.jsx'
import { useGetTournamentStandingsQuery, useGetTournamentsQuery } from '../../features/tournaments/tournamentApi.js'

function formatExtra(value) {
  const extra = Number(value) || 0
  if (extra > 0) return `+${extra}`
  return String(extra)
}

function preferredTournament(tournaments, overview = []) {
  const withTeams = overview.find((tournament) => tournament.teamCount > 0)
  return (
    tournaments.find((tournament) => tournament.status === 'ongoing') ||
    tournaments.find((tournament) => tournament.status === 'completed') ||
    tournaments.find((tournament) => tournament.id === withTeams?.id) ||
    tournaments[0] ||
    null
  )
}

export function TournamentPointsSection({ overviewTournaments = [] }) {
  const {
    data: tournamentData,
    isLoading: tournamentsLoading,
    isError: tournamentsError,
  } = useGetTournamentsQuery({ page: 1, limit: 50 })
  const tournaments = useMemo(() => tournamentData?.items || [], [tournamentData])
  const [selectedId, setSelectedId] = useState('')
  const resolvedId =
    selectedId && tournaments.some((tournament) => tournament.id === selectedId)
      ? selectedId
      : preferredTournament(tournaments, overviewTournaments)?.id || ''

  const selectedTournament = tournaments.find((tournament) => tournament.id === resolvedId) || null
  const tournamentOptions = useMemo(
    () => tournaments.map((tournament) => ({ value: tournament.id, label: tournament.name })),
    [tournaments],
  )
  const selectedOption = tournamentOptions.find((option) => option.value === resolvedId) || null

  const {
    data: standingsData,
    isLoading: standingsLoading,
    isError: standingsError,
    isFetching,
  } = useGetTournamentStandingsQuery(resolvedId, { skip: !resolvedId })

  const standings = standingsData?.standings || []
  const leaderId = standings.find((row) => row.matchesPlayed > 0 || row.tournamentPoints > 0)?.teamId

  return (
    <Card padded={false} className="overflow-hidden">
      <div className="flex flex-col gap-4 px-5 py-5 md:flex-row md:items-end md:justify-between md:px-6">
        <div className="min-w-0">
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">Standings</p>
          <h2 className="mt-2 text-lg font-semibold tracking-tight">Tournament Points Table</h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            One tournament at a time. A completed match winner receives 3 points. Ranking uses tournament points, matches won, sets won, extra (+/-), total score, then team name.
          </p>
        </div>
        {tournaments.length > 1 && (
          <label className="block w-full md:max-w-xs">
            <span className="ui-label">Tournament</span>
            <SearchSelect
              inputId="dashboard-points-tournament"
              options={tournamentOptions}
              value={selectedOption}
              onChange={(option) => setSelectedId(option?.value || '')}
              placeholder="Select tournament"
              isClearable={false}
            />
          </label>
        )}
      </div>

      {tournamentsLoading && <p className="ui-loading px-5 pb-5 md:px-6">Loading tournaments...</p>}
      {tournamentsError && (
        <p className="px-5 pb-5 text-sm text-[var(--error)] md:px-6">Unable to load authorized tournaments.</p>
      )}

      {!tournamentsLoading && !tournamentsError && tournaments.length === 0 && (
        <div className="px-5 pb-5 md:px-6">
          <EmptyState
            title="No tournaments available."
            description="The points table appears when an authorized tournament is available."
          />
        </div>
      )}

      {resolvedId && standingsLoading && (
        <p className="ui-loading px-5 pb-5 md:px-6">Loading tournament points...</p>
      )}
      {resolvedId && standingsError && (
        <p className="px-5 pb-5 text-sm text-[var(--error)] md:px-6">Unable to load the tournament points table.</p>
      )}

      {resolvedId && !standingsLoading && !standingsError && (
        <>
          {selectedTournament && tournaments.length === 1 && (
            <p className="px-5 pb-3 text-sm text-[var(--text-secondary)] md:px-6">{selectedTournament.name}</p>
          )}
          {isFetching && !standingsLoading ? (
            <p className="px-5 pb-3 text-xs text-[var(--text-secondary)] md:px-6">Refreshing points table...</p>
          ) : null}
          {standings.length === 0 ? (
            <div className="px-5 pb-5 md:px-6">
              <EmptyState
                title="No teams in this tournament."
                description="Registered teams will appear here with match and set totals."
              />
            </div>
          ) : (
            <div className="ui-table-wrap">
              <table className="ui-table tournament-points-table">
                <thead>
                  <tr>
                    <th>Pos</th>
                    <th>Team / Player</th>
                    <th>Match</th>
                    <th>Set Played</th>
                    <th>Set Won</th>
                    <th>Set Lost</th>
                    <th>Total Score</th>
                    <th>Tournament Points</th>
                    <th>Extra (+/-)</th>
                  </tr>
                </thead>
                <tbody>
                  {standings.map((row) => (
                    <tr key={row.teamId} className={row.teamId === leaderId ? 'is-leader' : undefined}>
                      <td className="num">{row.position}</td>
                      <td>
                        <span className="font-medium">{row.teamName}</span>
                        {row.teamId === leaderId ? <span className="tournament-points-leader">Leader</span> : null}
                      </td>
                      <td className="num">{row.matchesPlayed}</td>
                      <td className="num">{row.setsPlayed}</td>
                      <td className="num">{row.setsWon}</td>
                      <td className="num">{row.setsLost}</td>
                      <td className="num">{row.totalScore}</td>
                      <td className="num">{row.tournamentPoints}</td>
                      <td className="num">{formatExtra(row.extra)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </Card>
  )
}
