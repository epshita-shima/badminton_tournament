import { Link } from 'react-router-dom'
import { Card } from '../common/Card.jsx'
import { EmptyState } from '../common/EmptyState.jsx'
import { MatchStatusBadge } from '../matches/MatchStatusBadge.jsx'
import { formatDisplayDate, formatDisplayTime } from '../../utils/dates.js'

export function UpcomingMatchesSection({ matches = [] }) {
  return (
    <Card padded={false} className="overflow-hidden">
      <div className="px-5 py-5 md:px-6">
        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">Schedule</p>
        <h2 className="mt-2 text-lg font-semibold tracking-tight">Upcoming matches</h2>
      </div>

      {matches.length === 0 ? (
        <div className="px-5 pb-5 md:px-6">
          <EmptyState title="No upcoming matches." description="Scheduled and ready matches will appear here." />
        </div>
      ) : (
        <>
          <div className="grid gap-3 px-5 pb-5 md:hidden">
            {matches.map((match) => (
              <Link key={match.id} to={`/matches/${match.id}`} className="dashboard-team-row">
                <div className="min-w-0">
                  <p className="font-semibold text-[var(--text-primary)]">{match.matchCode}</p>
                  <p className="mt-1 break-words text-sm text-[var(--text-primary)]">
                    {match.teamA?.name} vs {match.teamB?.name}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {match.tournamentName} · {formatDisplayDate(match.matchDate)} · {formatDisplayTime(match.startTime)}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">{match.court?.name || 'Court unassigned'}</p>
                </div>
                <MatchStatusBadge status={match.status} />
              </Link>
            ))}
          </div>
          <div className="ui-table-wrap hidden md:block">
            <table className="ui-table">
              <thead>
                <tr>
                  <th>Match</th>
                  <th>Teams</th>
                  <th>Tournament</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Court</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {matches.map((match) => (
                  <tr key={match.id}>
                    <td>
                      <Link to={`/matches/${match.id}`} className="font-medium text-[var(--text-primary)] hover:text-[var(--accent)]">
                        {match.matchCode}
                      </Link>
                    </td>
                    <td>
                      {match.teamA?.name} vs {match.teamB?.name}
                    </td>
                    <td>{match.tournamentName}</td>
                    <td className="date">{formatDisplayDate(match.matchDate)}</td>
                    <td>{formatDisplayTime(match.startTime)}</td>
                    <td>{match.court?.name || 'Unassigned'}</td>
                    <td>
                      <MatchStatusBadge status={match.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Card>
  )
}
