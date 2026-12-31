import { Card } from '../common/Card.jsx'
import { MatchStatusBadge } from '../matches/MatchStatusBadge.jsx'
import { TeamLeaderBadge } from '../teams/TeamLeaderBadge.jsx'
import { formatDisplayDate, formatDisplayTime } from '../../utils/dates.js'
import {
  completedSetCount,
  currentSetStatusLabel,
  formatSetNumber,
  leadingLabel,
  matchPointsForTeam,
  matchWinnerName,
  setDisplayStatus,
  setResultLine,
} from '../../utils/scoring.js'

function PlayerRow({ player }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] px-3 py-2">
      <div className="flex min-w-0 items-center gap-2">
        <p className="truncate font-medium">{player.name}</p>
        {player.isLeader && <TeamLeaderBadge />}
      </div>
      <div className="text-right">
        <p className="text-lg font-semibold text-[var(--highlight-text)]">{player.points}</p>
        <p className="text-[0.68rem] uppercase tracking-[0.08em] text-[var(--text-muted)]">Set pts</p>
      </div>
    </div>
  )
}

function TeamScoreCard({ team, align = 'left' }) {
  return (
    <Card className={team?.leading ? 'ring-2 ring-[var(--highlight)]' : ''}>
      <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
        {align === 'right' ? 'Team B' : 'Team A'}
      </p>
      <h2 className="mt-2 text-xl font-semibold">{team?.name || '—'}</h2>
      <p className="scoreboard-score mt-4">{team?.currentScore ?? 0}</p>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">Sets won: {team?.gamesWon ?? 0}</p>
      <div className="mt-4 space-y-2">
        {(team?.players || []).map((player) => (
          <PlayerRow key={player.id} player={player} />
        ))}
      </div>
    </Card>
  )
}

export function LiveScoreboard({ scoreboard }) {
  if (!scoreboard) {
    return null
  }

  const match = scoreboard.match
  const currentGame = scoreboard.currentGame

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
              {match.tournamentName}
            </p>
            <h2 className="mt-2 text-2xl font-semibold">
              {match.matchCode}
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              {match.court?.name || 'Court not assigned'}
              {match.court?.code ? ` · ${match.court.code}` : ''}
              {' · '}
              {formatDisplayDate(match.matchDate)}
              {' · '}
              {formatDisplayTime(match.startTime)}
            </p>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Scorekeeper: {match.assignedScorekeeper?.name || 'Not assigned'}
            </p>
          </div>
          <MatchStatusBadge status={match.status} />
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[1fr_auto_1fr] lg:items-stretch">
        <TeamScoreCard team={scoreboard.teamA} />
        <Card className="flex flex-col items-center justify-center text-center">
          <p className="text-sm text-[var(--text-secondary)]">Current set</p>
          <p className="mt-2 text-3xl font-semibold">{currentGame ? formatSetNumber(currentGame.gameNumber) : '—'}</p>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">{currentGame ? currentSetStatusLabel(currentGame.status) : 'Not started'}</p>
          <p className="mt-4 text-sm font-medium text-[var(--highlight-text)]">{leadingLabel(scoreboard)}</p>
          <p className="mt-3 text-sm text-[var(--text-secondary)]">
            Sets {scoreboard.teamA?.gamesWon ?? 0}–{scoreboard.teamB?.gamesWon ?? 0}
          </p>
          {completedSetCount(scoreboard) > 0 && (
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Total rally points {match.teamATotalPoints ?? 0}–{match.teamBTotalPoints ?? 0}
            </p>
          )}
          {match.status === 'completed' && matchWinnerName(scoreboard) && (
            <>
              <p className="mt-2 text-sm font-semibold text-[var(--success)]">
                Match winner: {matchWinnerName(scoreboard)}
              </p>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Match points {matchPointsForTeam(scoreboard, scoreboard.teamA?.id)}–
                {matchPointsForTeam(scoreboard, scoreboard.teamB?.id)}
              </p>
            </>
          )}
        </Card>
        <TeamScoreCard team={scoreboard.teamB} align="right" />
      </div>

      <Card>
        <p className="text-sm font-semibold">Sets</p>
        <div className="set-slot-list">
          {(scoreboard.games || []).map((game) => {
            const active = currentGame && String(game.id) === String(currentGame.id) && game.status !== 'not_required'
            return (
              <div
                key={game.id || game.gameNumber}
                className={`set-slot${active ? ' is-active' : ''}${game.status === 'completed' ? ' is-complete' : ''}${game.status === 'ready' ? ' is-ready' : ''}`}
              >
                <span>{setResultLine(game, scoreboard.teamA?.name, scoreboard.teamB?.name)}</span>
                <strong>{setDisplayStatus(game)}</strong>
              </div>
            )
          })}
        </div>
      </Card>
    </div>
  )
}
