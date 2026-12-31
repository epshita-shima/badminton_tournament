import { CalendarDays, Crown, Flag, Hash, MapPin, Trophy } from 'lucide-react'
import { PlayerAvatar } from '../players/PlayerAvatar.jsx'
import { formatDisplayDate, formatWeekday } from '../../utils/dates.js'
import {
  completedSetCount,
  currentSetStatusLabel,
  formatSetNumber,
  setResultLine,
} from '../../utils/scoring.js'
import { isTeamLeader } from '../../utils/teamLeader.js'
import {
  currentSetWinnerTeamId,
  playerRallyIndicators,
  playingPerformance,
  pointGridSize,
  scoringRuleSummary,
  teamNameById,
  teamResultLabel,
  teamWonCurrentSet,
  teamWonMatch,
  winnerTeamName,
} from '../../utils/publicScoreboard.js'

function HeaderMeta({ icon: Icon, label, value }) {
  if (!value) {
    return null
  }

  return (
    <div className="broadcast-meta-item">
      <Icon size={14} aria-hidden="true" />
      <div>
        <p className="broadcast-meta-label">{label}</p>
        <p className="broadcast-meta-value">{value}</p>
      </div>
    </div>
  )
}

function PointHistoryGrid({ pointHistory, playerId, scoringConfig, highlightWinningPoints }) {
  const indicators = playerRallyIndicators(pointHistory, playerId)
  const size = pointGridSize(scoringConfig, indicators.length)
  const cells = Array.from({ length: size }, (_, index) =>
    index < indicators.length ? indicators[index] : null,
  )

  return (
    <div className="broadcast-point-grid" aria-label="Player point history">
      {cells.map((value, index) => (
        <span
          key={`${playerId}-${index}`}
          className={`broadcast-point-cell${value === 1 ? ' is-scored' : ''}${value === 0 ? ' is-missed' : ''}${
            highlightWinningPoints && value === 1 ? ' is-winning' : ''
          }`}
          title={
            value === 1
              ? `Rally ${index + 1}: point won`
              : value === 0
                ? `Rally ${index + 1}: point not won`
                : undefined
          }
        >
          {value === null ? '' : value}
        </span>
      ))}
    </div>
  )
}

function LeaderCrown() {
  return (
    <span className="broadcast-crown" tabIndex={0} title="Team leader" aria-label="Team leader">
      <Crown size={12} strokeWidth={2.2} aria-hidden="true" />
    </span>
  )
}

function PlayerBroadcastCard({ player, team, pointHistory, scoringConfig, positionLabel, highlightWinner }) {
  const performance = playingPerformance(player.points, team.currentScore)
  const isLeader = isTeamLeader(team, player)

  return (
    <article className={`broadcast-player-card${highlightWinner ? ' is-winner' : ''}`}>
      <div className="broadcast-player-photo">
        <div className="broadcast-avatar-wrap">
          <PlayerAvatar player={player} size="xl" />
          {isLeader && <LeaderCrown />}
        </div>
      </div>
      <h3 className="broadcast-player-name">{player.name || '—'}</h3>
      <p className="broadcast-position">{positionLabel}</p>
      <div className="broadcast-stats">
        <div>
          <span>Points</span>
          <strong>{player.points ?? 0}</strong>
        </div>
        <div>
          <span>Performance</span>
          <strong className={highlightWinner && performance != null ? 'is-success' : undefined}>
            {performance == null ? '—' : `${performance}%`}
          </strong>
        </div>
      </div>
      <PointHistoryGrid
        pointHistory={pointHistory}
        playerId={player.id}
        scoringConfig={scoringConfig}
        highlightWinningPoints={highlightWinner}
      />
    </article>
  )
}

function TeamBroadcastPanel({ team, scoreboard, side }) {
  const players = team?.players || []
  const result = teamResultLabel(scoreboard, team)
  const wonMatch = teamWonMatch(scoreboard, team)
  const wonCurrentSet = teamWonCurrentSet(scoreboard, team)
  const highlightWinner = wonMatch || wonCurrentSet
  const resultClass =
    result === 'RESULT: WIN' ? 'is-win' : result === 'RESULT: LOSS' ? 'is-loss' : 'is-open'

  return (
    <section className={`broadcast-team-panel${wonMatch || wonCurrentSet ? ' is-winner' : ''}`}>
      <div className="broadcast-team-heading">
        <p className="broadcast-kicker">{side === 'B' ? 'Team B' : 'Team A'}</p>
        <h2>{team?.name || '—'}</h2>
      </div>
      <div className="broadcast-player-row">
        {players.slice(0, 2).map((player, index) => (
          <PlayerBroadcastCard
            key={player.id}
            player={player}
            team={team}
            pointHistory={scoreboard.pointHistory}
            scoringConfig={scoreboard.scoringConfig}
            positionLabel={index === 0 ? '1ST MAN' : '2ND MAN'}
            highlightWinner={highlightWinner}
          />
        ))}
      </div>
      <div className={`broadcast-result ${resultClass}`}>{result}</div>
    </section>
  )
}

function matchStateLabel(scoreboard) {
  const status = scoreboard?.match?.status
  if (status === 'completed') {
    return 'COMPLETED'
  }
  if (status === 'live') {
    return 'LIVE'
  }
  if (status === 'cancelled') {
    return 'CANCELLED'
  }
  return 'IN PROGRESS'
}

function CenterScoreboard({ scoreboard }) {
  const match = scoreboard.match
  const currentGame = scoreboard.currentGame
  const winner = winnerTeamName(scoreboard)
  const matchCompleted = match.status === 'completed' && Boolean(winner)
  const setWinnerId = currentSetWinnerTeamId(scoreboard)
  const setCompleted = Boolean(setWinnerId)
  const stateLabel = matchStateLabel(scoreboard)

  return (
    <section className="broadcast-center-panel">
      <p className={`broadcast-state${match.status === 'live' ? ' is-live' : ''}${matchCompleted ? ' is-complete' : ''}`}>
        {stateLabel}
      </p>
      <div className="broadcast-score-row">
        <div
          className={`broadcast-score-box${scoreboard.teamA?.leading ? ' is-leading' : ''}${
            (matchCompleted && String(match.winnerTeamId) === String(scoreboard.teamA?.id)) ||
            (setCompleted && setWinnerId === String(scoreboard.teamA?.id))
              ? ' is-winner'
              : ''
          }`}
        >
          <p>{scoreboard.teamA?.name || 'Team A'}</p>
          <strong>{scoreboard.teamA?.currentScore ?? 0}</strong>
        </div>
        <span className="broadcast-vs">VS</span>
        <div
          className={`broadcast-score-box${scoreboard.teamB?.leading ? ' is-leading' : ''}${
            (matchCompleted && String(match.winnerTeamId) === String(scoreboard.teamB?.id)) ||
            (setCompleted && setWinnerId === String(scoreboard.teamB?.id))
              ? ' is-winner'
              : ''
          }`}
        >
          <p>{scoreboard.teamB?.name || 'Team B'}</p>
          <strong>{scoreboard.teamB?.currentScore ?? 0}</strong>
        </div>
      </div>
      <div className="broadcast-center-meta">
        <div>
          <span>Current set</span>
          <strong>{currentGame ? formatSetNumber(currentGame.gameNumber) : '—'}</strong>
        </div>
        <div>
          <span>Set status</span>
          <strong className={setCompleted ? 'is-success' : undefined}>
            {currentGame ? currentSetStatusLabel(currentGame.status) : 'Not started'}
          </strong>
        </div>
        <div>
          <span>Sets won</span>
          <strong>
            {scoreboard.teamA?.gamesWon ?? 0} – {scoreboard.teamB?.gamesWon ?? 0}
          </strong>
        </div>
        {completedSetCount(scoreboard) > 0 && (
          <div>
            <span>Total rally points</span>
            <strong>
              {scoreboard.match.teamATotalPoints ?? 0} – {scoreboard.match.teamBTotalPoints ?? 0}
            </strong>
          </div>
        )}
      </div>
      <p className="broadcast-rule">{scoringRuleSummary(scoreboard.scoringConfig)}</p>
      <div className="broadcast-set-list">
        {(scoreboard.games || []).map((game) => {
          const active = currentGame && String(game.id) === String(currentGame.id) && game.status !== 'not_required'
          const won = game.status === 'completed' && Boolean(game.winnerTeamId)
          return (
            <p
              key={game.id || game.gameNumber}
              className={`broadcast-set-line${active ? ' is-active' : ''}${game.status === 'ready' ? ' is-ready' : ''}${
                won ? ' is-won' : ''
              }`}
            >
              {setResultLine(
                {
                  ...game,
                  winnerName: teamNameById(scoreboard, game.winnerTeamId),
                },
                scoreboard.teamA?.name,
                scoreboard.teamB?.name,
              )}
            </p>
          )
        })}
      </div>
      {matchCompleted && (
        <>
          <p className="broadcast-winner">Match winner: {winner}</p>
          <p className="broadcast-rule">
            Match points: {scoreboard.teamA?.name || 'Team A'} {scoreboard.match.teamAMatchPoints ?? 0} ·{' '}
            {scoreboard.teamB?.name || 'Team B'} {scoreboard.match.teamBMatchPoints ?? 0}
          </p>
          <p className="broadcast-rule">
            Total rally points: {scoreboard.teamA?.name || 'Team A'} {scoreboard.match.teamATotalPoints ?? 0} ·{' '}
            {scoreboard.teamB?.name || 'Team B'} {scoreboard.match.teamBTotalPoints ?? 0}
          </p>
        </>
      )}
    </section>
  )
}

export function PublicBroadcastScoreboard({ scoreboard }) {
  if (!scoreboard) {
    return null
  }

  const match = scoreboard.match
  const weekday = formatWeekday(match.matchDate)

  return (
    <div className="broadcast-shell">
      <header className="broadcast-header">
        <div className="broadcast-header-title">
          <p className="broadcast-kicker">
            <Trophy size={13} aria-hidden="true" />
            Score Board
          </p>
          <h1>{match.tournamentName || 'Tournament'}</h1>
        </div>
        <div className="broadcast-meta-grid">
          <HeaderMeta icon={Hash} label="Match" value={match.matchCode} />
          <HeaderMeta icon={CalendarDays} label="Date" value={match.matchDate ? formatDisplayDate(match.matchDate) : ''} />
          <HeaderMeta icon={CalendarDays} label="Day" value={weekday} />
          <HeaderMeta icon={Flag} label="Group" value={match.roundName} />
          <HeaderMeta icon={MapPin} label="Venue" value={match.venue} />
        </div>
      </header>

      <div className="broadcast-board">
        <TeamBroadcastPanel team={scoreboard.teamA} scoreboard={scoreboard} side="A" />
        <CenterScoreboard scoreboard={scoreboard} />
        <TeamBroadcastPanel team={scoreboard.teamB} scoreboard={scoreboard} side="B" />
      </div>
    </div>
  )
}
