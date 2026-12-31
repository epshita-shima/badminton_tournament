import { Link } from 'react-router-dom'
import { Card } from '../common/Card.jsx'
import { EmptyState } from '../common/EmptyState.jsx'
import { formatDisplayDateTime } from '../../utils/dates.js'
import { formatSetNumber } from '../../utils/scoring.js'

function setScoreLine(sets = []) {
  if (!sets.length) {
    return 'No completed sets'
  }

  return sets
    .map((set) =>
      set.autoAwarded
        ? `${formatSetNumber(set.gameNumber)} Auto-awarded (15–0)`
        : `${formatSetNumber(set.gameNumber)} ${set.teamAScore}–${set.teamBScore}`,
    )
    .join(' · ')
}

export function RecentResultsSection({ results = [] }) {
  return (
    <Card padded={false} className="overflow-hidden">
      <div className="px-5 py-5 md:px-6">
        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">Results</p>
        <h2 className="mt-2 text-lg font-semibold tracking-tight">Recent match results</h2>
      </div>

      {results.length === 0 ? (
        <div className="px-5 pb-5 md:px-6">
          <EmptyState title="No completed matches." description="Finished match results will appear here." />
        </div>
      ) : (
        <div className="divide-y divide-[var(--border)]">
          {results.map((match) => (
            <article key={match.id} className="px-5 py-4 md:px-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <Link to={`/matches/${match.id}`} className="font-semibold text-[var(--text-primary)] hover:text-[var(--accent)]">
                    {match.matchCode}
                  </Link>
                  <p className="mt-1 break-words text-sm text-[var(--text-primary)]">
                    {match.teamA?.name} vs {match.teamB?.name}
                  </p>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">{setScoreLine(match.sets)}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-[var(--success)]">{match.winnerName || 'Winner unavailable'}</p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">{match.tournamentName}</p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">{formatDisplayDateTime(match.completedAt)}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </Card>
  )
}
