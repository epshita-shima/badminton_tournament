import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Trophy } from 'lucide-react'
import { Card } from '../common/Card.jsx'
import { Button } from '../common/Button.jsx'
import { EmptyState } from '../common/EmptyState.jsx'
import { PlayerAvatar } from '../players/PlayerAvatar.jsx'
import { StatusBadge } from '../tournaments/StatusBadge.jsx'
import { useGetPublicDashboardManOfTheTournamentQuery } from '../../features/scoring/scoringApi.js'
import { manOfTheTournamentPlayerPath, manOfTheTournamentTitle } from '../../utils/manOfTheTournament.js'

function AwardWinner({ player }) {
  return (
    <div className="dashboard-award-winner">
      <PlayerAvatar player={{ name: player.playerName, profileImage: player.profileImage }} size="lg" />
      <div className="min-w-0">
        <Link to={manOfTheTournamentPlayerPath(player.playerId)} className="motm-player-link">
          {player.playerName}
        </Link>
        <p className="dashboard-award-team">{player.teamName}</p>
        <p className="dashboard-award-points">
          <strong>{player.totalPoints}</strong>
          <span>individual points</span>
        </p>
      </div>
    </div>
  )
}

function AwardCard({ award }) {
  const title = award.awardState === 'empty'
    ? award.tournamentStatus === 'completed'
      ? 'MAN OF THE TOURNAMENT'
      : 'CURRENT TOP SCORER'
    : manOfTheTournamentTitle(award)
  const isFinal = award.awardState === 'final'

  return (
    <Card className={`dashboard-award-card${isFinal ? ' is-final' : ' is-provisional'}`}>
      <div className="dashboard-award-top">
        <span className="motm-trophy" aria-hidden="true">
          <Trophy size={18} strokeWidth={2.1} />
        </span>
        <div className="min-w-0">
          <p className="motm-kicker">{isFinal ? 'Tournament award' : 'Live provisional ranking'}</p>
          <h3 className="dashboard-award-title">{title}</h3>
        </div>
        <StatusBadge status={award.tournamentStatus} />
      </div>

      <p className="dashboard-award-tournament">{award.tournamentName}</p>
      {!isFinal && award.awardState !== 'empty' && (
        <p className="dashboard-award-note">Provisional ranking, not the final award.</p>
      )}
      {award.isTie && (
        <p className="dashboard-award-note">
          {isFinal ? 'Joint winners share the highest point total.' : 'These players currently share the highest point total.'}
        </p>
      )}

      {award.awardState === 'empty' ? (
        <EmptyState
          title={award.tournamentStatus === 'completed' ? 'No Man of the Tournament' : 'No current top scorer yet'}
          description="No valid individual points have been recorded for this tournament."
        />
      ) : (
        <div className={`dashboard-award-winners${award.winners.length > 1 ? ' is-tie' : ''}`}>
          {award.winners.map((player) => (
            <AwardWinner key={player.playerId} player={player} />
          ))}
        </div>
      )}
    </Card>
  )
}

export function DashboardAwardSection() {
  const [page, setPage] = useState(1)
  const { data, isLoading, isError } = useGetPublicDashboardManOfTheTournamentQuery(
    { page, limit: 6 },
    { refetchOnFocus: true, refetchOnMountOrArgChange: true },
  )
  const items = data?.items || []
  const pages = data?.pagination?.pages || 1

  return (
    <section className="space-y-4">
      <div>
        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">Championship awards</p>
        <h2 className="mt-2 text-lg font-semibold tracking-tight text-[var(--text-primary)]">Man of the Tournament</h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Completed tournaments show the final award. Other tournaments show the current top scorer as a provisional ranking.
        </p>
      </div>

      {isLoading && <p className="ui-loading">Loading tournament awards...</p>}
      {isError && <p className="text-sm text-[var(--error)]">Unable to load tournament awards.</p>}

      {!isLoading && !isError && items.length === 0 && (
        <EmptyState
          title="No tournament awards yet"
          description="Current top scorers and Man of the Tournament results will appear here after valid scoring events are recorded."
        />
      )}

      {items.length > 0 && (
        <div className="dashboard-award-grid">
          {items.map((award) => (
            <AwardCard key={award.tournamentId} award={award} />
          ))}
        </div>
      )}

      {pages > 1 && (
        <div className="flex items-center justify-between gap-3">
          <Button
            variant="light"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((current) => current - 1)}
            icon={ChevronLeft}
          >
            Previous
          </Button>
          <p className="text-sm text-[var(--text-secondary)]">
            Page {data?.pagination?.page || 1} of {pages}
          </p>
          <Button
            variant="light"
            size="sm"
            disabled={page >= pages}
            onClick={() => setPage((current) => current + 1)}
            trailingIcon={ChevronRight}
          >
            Next
          </Button>
        </div>
      )}
    </section>
  )
}
