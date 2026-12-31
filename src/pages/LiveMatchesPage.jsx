import { PageHeader } from '../components/common/PageHeader.jsx'
import { Card } from '../components/common/Card.jsx'
import { ButtonLink } from '../components/common/Button.jsx'
import { EmptyState } from '../components/common/EmptyState.jsx'
import { MatchStatusBadge } from '../components/matches/MatchStatusBadge.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useGetLiveMatchesQuery } from '../features/scoring/scoringApi.js'
import { canOpenLiveScoring, formatSetNumber, gameScoreLine } from '../utils/scoring.js'

export function LiveMatchesPage() {
  const { user } = useAuth()
  const { data, isLoading, isError } = useGetLiveMatchesQuery()
  const items = data?.items || []

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Live"
        title="Live Scoreboard"
        description="Open a match scoreboard or the read-only viewer for any assigned court."
      />

      {isLoading && <p className="ui-loading">Loading live matches...</p>}
      {isError && <p className="text-sm text-[var(--error)]">Unable to load live matches.</p>}
      {!isLoading && items.length === 0 && (
        <EmptyState title="No live matches." description="Assigned matches will appear here when they are scheduled or in play." />
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {items.map((scoreboard) => {
          const match = scoreboard.match
          const scoringMatch = {
            assignedScorekeeperId: match.assignedScorekeeper?.id,
            assignedScorekeeper: match.assignedScorekeeper,
          }
          return (
            <Card key={match.id}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-[var(--text-secondary)]">{match.tournamentName}</p>
                  <h2 className="mt-1 text-lg font-semibold">{match.matchCode}</h2>
                </div>
                <MatchStatusBadge status={match.status} />
              </div>
              <p className="mt-3 font-medium">
                {scoreboard.teamA.name} vs {scoreboard.teamB.name}
              </p>
              <p className="mt-2 text-3xl font-semibold text-[var(--highlight-text)]">
                {scoreboard.teamA.currentScore} – {scoreboard.teamB.currentScore}
              </p>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                {match.court?.name || 'Court not assigned'}
                {scoreboard.currentGame ? ` · ${formatSetNumber(scoreboard.currentGame.gameNumber)}` : ''}
              </p>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">{gameScoreLine(scoreboard.games)}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {canOpenLiveScoring(user, scoringMatch) && (
                  <ButtonLink to={`/matches/${match.id}/live`} size="sm">
                    Live Scoring
                  </ButtonLink>
                )}
                <ButtonLink to={`/live-scoreboard/${match.id}`} variant="secondary" size="sm">
                  Viewer
                </ButtonLink>
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
