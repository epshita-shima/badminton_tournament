import { Radio } from 'lucide-react'
import { Card } from '../common/Card.jsx'
import { ButtonLink } from '../common/Button.jsx'
import { EmptyState } from '../common/EmptyState.jsx'
import { MatchStatusBadge } from '../matches/MatchStatusBadge.jsx'
import { formatSetNumber } from '../../utils/scoring.js'

export function LiveMatchesSection({ matches = [], canScore = false }) {
  return (
    <Card className="dashboard-live-panel">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">In play</p>
          <h2 className="mt-2 text-lg font-semibold tracking-tight">Live matches</h2>
        </div>
        <span className="dashboard-live-pill">
          <Radio size={14} aria-hidden="true" />
          {matches.length} live
        </span>
      </div>

      {matches.length === 0 ? (
        <div className="mt-5">
          <EmptyState
            title="No matches are live."
            description="Live scores will appear here when a match starts."
          />
        </div>
      ) : (
        <div className="mt-5 grid gap-3">
          {matches.map((match) => (
            <article key={match.id} className="dashboard-live-card">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-secondary)]">
                    {match.matchCode}
                  </p>
                  <h3 className="mt-1 break-words text-base font-semibold text-[var(--text-primary)]">
                    {match.teamA?.name} vs {match.teamB?.name}
                  </h3>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">{match.tournamentName}</p>
                </div>
                <MatchStatusBadge status={match.status} />
              </div>
              <p className="mt-4 text-3xl font-semibold tracking-tight text-[var(--accent)]">
                {match.teamAScore} – {match.teamBScore}
              </p>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                {match.currentSet ? formatSetNumber(match.currentSet) : 'Set pending'}
                {match.court?.name ? ` · ${match.court.name}` : ''}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <ButtonLink to={`/matches/${match.id}`} variant="light" size="sm">
                  Match details
                </ButtonLink>
                {canScore ? (
                  <ButtonLink to={`/matches/${match.id}/live`} variant="gold" size="sm">
                    Live scoring
                  </ButtonLink>
                ) : (
                  <ButtonLink to={`/live-scoreboard/${match.id}`} variant="secondary" size="sm">
                    Viewer
                  </ButtonLink>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </Card>
  )
}
