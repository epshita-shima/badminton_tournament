import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Crown, Trophy } from 'lucide-react'
import { Card } from '../components/common/Card.jsx'
import { ButtonLink } from '../components/common/Button.jsx'
import { EmptyState } from '../components/common/EmptyState.jsx'
import { PlayerAvatar } from '../components/players/PlayerAvatar.jsx'
import { useGetPublicPlayerQuery } from '../features/players/publicPlayerApi.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { Breadcrumbs } from '../components/layout/Breadcrumbs.jsx'
import { formatDisplayDate } from '../utils/dates.js'
import { formatWinPercentage, matchResultLabel, participationLabel } from '../utils/publicPlayers.js'
import { setResultLine } from '../utils/scoring.js'

function StatTile({ label, value, tone }) {
  return (
    <div className={`public-stat-tile${tone === 'success' ? ' is-success' : ''}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

function ResultBadge({ result, status }) {
  const label = matchResultLabel(result, status)
  const tone = result === 'Win' ? 'is-success' : status === 'live' ? 'is-live' : ''

  return <span className={`public-profile-badge ${tone}`.trim()}>{label}</span>
}

function ParticipationBadge({ status }) {
  const tone = status === 'registered' ? 'is-success' : ''
  return <span className={`public-profile-badge ${tone}`.trim()}>{participationLabel(status)}</span>
}

export function PublicPlayerProfilePage() {
  const { playerId } = useParams()
  const { data, isLoading, isError } = useGetPublicPlayerQuery(playerId)
  const player = data?.player
  useDocumentTitle(player?.name || 'Player Profile')

  if (isLoading) {
    return <p className="ui-loading">Loading player profile...</p>
  }

  if (isError || !player) {
    return (
      <EmptyState
        title="This player profile is not available."
        description="The player may be inactive, unregistered, or the link may be incorrect."
        action={<ButtonLink to="/players">Back to Players</ButtonLink>}
      />
    )
  }

  return (
    <div className="public-player-profile space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Players', to: '/players' },
          { label: player.name },
        ]}
      />

      <ButtonLink to="/players" variant="light" icon={ArrowLeft}>
        Back to Players
      </ButtonLink>

      <Card>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="public-avatar-wrap public-avatar-wrap-lg">
            <PlayerAvatar player={player} size="xl" />
            {player.isLeader && (
              <span className="broadcast-crown" title="Team leader" aria-label="Team leader">
                <Crown size={12} strokeWidth={2.2} aria-hidden="true" />
              </span>
            )}
          </div>
          <div className="min-w-0">
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">Player profile</p>
            <h1 className="mt-1 break-words text-3xl font-semibold tracking-tight">{player.name}</h1>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">Public ID {player.publicId}</p>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-[var(--text-secondary)]">
              {player.department && <span>{player.department}</span>}
              <span>{player.currentTeam?.name || 'No current team'}</span>
              <span className={`public-profile-badge ${player.isActive ? 'is-success' : ''}`.trim()}>
                {player.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
            {player.tournaments?.length > 0 && (
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                {player.tournaments.map((tournament) => tournament.name).join(' · ')}
              </p>
            )}
          </div>
        </div>
      </Card>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold tracking-tight">Player statistics</h2>
        <div className="public-stat-grid">
          <StatTile label="Individual points" value={player.statistics.totalPoints} />
          <StatTile label="Matches played" value={player.statistics.matchesPlayed} />
          <StatTile
            label="Matches won"
            value={player.statistics.matchesWon}
            tone={player.statistics.matchesWon > 0 ? 'success' : undefined}
          />
          <StatTile label="Matches lost" value={player.statistics.matchesLost} />
          <StatTile
            label="Win percentage"
            value={formatWinPercentage(player.statistics.winPercentage)}
            tone={player.statistics.winPercentage > 0 ? 'success' : undefined}
          />
          <StatTile label="Tournaments" value={player.statistics.tournamentCount} />
        </div>
      </section>

      <Card padded={false} className="overflow-hidden">
        <div className="px-5 py-5 md:px-6">
          <h2 className="text-lg font-semibold tracking-tight">Match history</h2>
        </div>
        {player.matchHistory?.length ? (
          <>
            <div className="space-y-3 px-5 pb-5 md:hidden">
              {player.matchHistory.map((item) => (
                <div key={item.matchId} className="rounded-xl border border-[var(--border)] px-4 py-3">
                  <p className="font-medium">{item.tournamentName || '—'}</p>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">
                    {item.matchCode} · vs {item.opponentTeam || '—'}
                  </p>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">{formatDisplayDate(item.matchDate)}</p>
                  <p className="mt-2 flex items-center gap-2 text-sm">
                    <ResultBadge result={item.result} status={item.status} />
                    <span>{item.playerPoints} pts</span>
                  </p>
                  {item.sets?.length ? (
                    <div className="mt-2 space-y-1 text-xs text-[var(--text-secondary)]">
                      {item.sets.map((game) => (
                        <p key={`${item.matchId}-${game.gameNumber}`}>{setResultLine(game)}</p>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
            <div className="ui-table-wrap hidden md:block">
              <table className="ui-table">
                <thead>
                  <tr>
                    <th>Tournament</th>
                    <th>Match</th>
                    <th>Opponent</th>
                    <th>Date</th>
                    <th>Result</th>
                    <th>Sets</th>
                    <th>Points</th>
                  </tr>
                </thead>
                <tbody>
                  {player.matchHistory.map((item) => (
                    <tr key={item.matchId}>
                      <td>{item.tournamentName || '—'}</td>
                      <td>{item.matchCode}</td>
                      <td>{item.opponentTeam || '—'}</td>
                      <td>{formatDisplayDate(item.matchDate)}</td>
                      <td>
                        <ResultBadge result={item.result} status={item.status} />
                      </td>
                      <td>
                        {item.sets?.length
                          ? item.sets.map((game) => setResultLine(game)).join(' · ')
                          : '—'}
                      </td>
                      <td>{item.playerPoints}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="px-5 pb-5 md:px-6">
            <EmptyState title="No matches recorded yet." description="Completed and scheduled matches will appear here." />
          </div>
        )}
      </Card>

      <Card>
        <h2 className="text-lg font-semibold tracking-tight">Tournament history</h2>
        <div className="mt-4 space-y-3">
          {player.tournamentHistory?.length ? (
            player.tournamentHistory.map((item) => (
              <div
                key={`${item.tournamentId}-${item.teamId}`}
                className={`public-profile-history-card${item.participationStatus === 'registered' ? ' is-success' : ''}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-medium">{item.tournamentName}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-[var(--text-secondary)]">
                      <span>{item.teamName}</span>
                      <ParticipationBadge status={item.participationStatus} />
                    </p>
                  </div>
                  <p className="shrink-0 text-sm text-[var(--text-secondary)]">
                    {item.totalPoints} pts · {item.matchesPlayed} matches ·{' '}
                    <span className={item.matchesWon > 0 ? 'public-profile-win-count' : undefined}>
                      {item.matchesWon > 0 && <Trophy size={13} aria-hidden="true" />}
                      {item.matchesWon} wins
                    </span>
                  </p>
                </div>
              </div>
            ))
          ) : (
            <EmptyState title="No tournament history." description="Registered tournament appearances will appear here." />
          )}
        </div>
      </Card>

      <p className="text-sm text-[var(--text-muted)]">
        Looking for another player? <Link to="/players" className="text-[var(--accent)]">Return to the directory</Link>.
      </p>
    </div>
  )
}
