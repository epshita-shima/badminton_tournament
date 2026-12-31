import { Link } from 'react-router-dom'
import { Card } from '../common/Card.jsx'
import { EmptyState } from '../common/EmptyState.jsx'

export function TeamPerformanceSection({ teams }) {
  const recent = teams?.recent || []
  const performance = teams?.performance || []

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <Card>
        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">Teams</p>
        <h2 className="mt-2 text-lg font-semibold tracking-tight">Team overview</h2>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          {teams?.totalRegistered ?? 0} registered teams in authorized tournaments.
        </p>

        {recent.length === 0 ? (
          <div className="mt-5">
            <EmptyState title="No registered teams." description="Newly registered teams will appear here." />
          </div>
        ) : (
          <div className="mt-5 grid gap-3">
            {recent.map((team) => (
              <Link key={team.id} to={`/teams/${team.id}`} className="dashboard-team-row">
                <div className="min-w-0">
                  <p className="break-words font-semibold text-[var(--text-primary)]">{team.name}</p>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">
                    {(team.players || []).join(' · ') || 'Players unavailable'}
                  </p>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">{team.tournamentName}</p>
              </Link>
            ))}
          </div>
        )}
      </Card>

      <Card>
        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">Performance</p>
        <h2 className="mt-2 text-lg font-semibold tracking-tight">Top performing teams</h2>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Ranked by completed match wins. Tournament points are not included.
        </p>

        {performance.length === 0 ? (
          <div className="mt-5">
            <EmptyState
              title="No completed match results."
              description="Team wins and win percentage will appear after matches are completed."
            />
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="ui-table">
              <thead>
                <tr>
                  <th>Team</th>
                  <th>Wins</th>
                  <th>Losses</th>
                  <th>Win %</th>
                </tr>
              </thead>
              <tbody>
                {performance.map((team) => (
                  <tr key={team.id}>
                    <td>
                      <Link to={`/teams/${team.id}`} className="font-medium text-[var(--text-primary)] hover:text-[var(--accent)]">
                        {team.name}
                      </Link>
                    </td>
                    <td className="num">{team.wins}</td>
                    <td className="num">{team.losses}</td>
                    <td className="num">{team.winPercentage == null ? '—' : `${team.winPercentage}%`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
