import { Link } from 'react-router-dom'
import { Card } from '../common/Card.jsx'
import { EmptyState } from '../common/EmptyState.jsx'
import { StatusBadge } from '../tournaments/StatusBadge.jsx'

export function TournamentOverviewSection({ tournaments = [] }) {
  return (
    <Card>
      <div>
        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">Events</p>
        <h2 className="mt-2 text-lg font-semibold tracking-tight">Tournament overview</h2>
      </div>

      {tournaments.length === 0 ? (
        <div className="mt-5">
          <EmptyState title="No tournaments available." description="Authorized tournaments will appear here." />
        </div>
      ) : (
        <div className="mt-5 grid gap-3">
          {tournaments.map((tournament) => (
            <article key={tournament.id} className="dashboard-tournament-card">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <Link
                    to={`/tournaments/${tournament.id}`}
                    className="break-words font-semibold text-[var(--text-primary)] hover:text-[var(--accent)]"
                  >
                    {tournament.name}
                  </Link>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">{tournament.venue || 'Venue not set'}</p>
                </div>
                <StatusBadge status={tournament.status} />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.12em] text-[var(--text-secondary)]">Teams</p>
                  <p className="mt-1 font-semibold">{tournament.teamCount}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.12em] text-[var(--text-secondary)]">Matches</p>
                  <p className="mt-1 font-semibold">{tournament.totalMatches}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.12em] text-[var(--text-secondary)]">Completed</p>
                  <p className="mt-1 font-semibold text-[var(--success)]">{tournament.completedMatches}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.12em] text-[var(--text-secondary)]">Remaining</p>
                  <p className="mt-1 font-semibold">{tournament.remainingMatches}</p>
                </div>
              </div>
              <div className="mt-4">
                <div className="mb-2 flex items-center justify-between text-xs text-[var(--text-secondary)]">
                  <span>Progress</span>
                  <span>{tournament.progress}%</span>
                </div>
                <div className="dashboard-progress-track">
                  <span className="dashboard-progress-fill" style={{ width: `${tournament.progress}%` }} />
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </Card>
  )
}
