import { Link } from 'react-router-dom'
import { Trophy } from 'lucide-react'
import { Card } from '../common/Card.jsx'
import { EmptyState } from '../common/EmptyState.jsx'
import { PlayerAvatar } from '../players/PlayerAvatar.jsx'
import {
  manOfTheTournamentEmptyCopy,
  manOfTheTournamentPlayerPath,
  manOfTheTournamentTitle,
} from '../../utils/manOfTheTournament.js'

function WinnerCard({ player, featured = false }) {
  return (
    <article className={`motm-winner${featured ? ' is-featured' : ''}`}>
      <PlayerAvatar player={{ name: player.playerName, profileImage: player.profileImage }} size={featured ? 'xl' : 'lg'} />
      <div className="min-w-0">
        <Link to={manOfTheTournamentPlayerPath(player.playerId)} className="motm-player-link">
          {player.playerName}
        </Link>
        <p className="motm-team">{player.teamName}</p>
        <p className="motm-points">
          <strong>{player.totalPoints}</strong>
          <span>individual points</span>
        </p>
      </div>
    </article>
  )
}

export function ManOfTheTournamentCard({ award, isLoading }) {
  if (isLoading && !award) {
    return (
      <Card>
        <p className="ui-loading">Loading tournament scoring leaders...</p>
      </Card>
    )
  }

  if (!award || award.awardState === 'empty') {
    const empty = manOfTheTournamentEmptyCopy(award)
    return (
      <Card>
        <h2 className="text-lg font-semibold tracking-tight">
          {award?.tournamentStatus === 'completed' ? 'Man of the Tournament' : 'Current Top Scorer'}
        </h2>
        <div className="mt-4">
          <EmptyState title={empty.title} description={empty.description} />
        </div>
      </Card>
    )
  }

  const title = manOfTheTournamentTitle(award)
  const isFinal = award.awardState === 'final'
  const winners = award.winners || []

  return (
    <Card className={`motm-card${isFinal ? ' is-final' : ' is-provisional'}`}>
      <div className="motm-header">
        <span className="motm-trophy" aria-hidden="true">
          <Trophy size={22} strokeWidth={2.1} />
        </span>
        <div>
          <p className="motm-kicker">{isFinal ? 'Tournament award' : 'Live provisional ranking'}</p>
          <h2 className="motm-title">{title}</h2>
          <p className="motm-copy">
            {isFinal
              ? 'Determined by total valid individual points across every match in this tournament.'
              : 'Provisional ranking from valid individual points so far. The Man of the Tournament award is confirmed after the tournament is completed.'}
          </p>
        </div>
      </div>

      {award.isTie && (
        <p className="motm-tie">
          {isFinal
            ? 'Tie: these players share the highest individual point total.'
            : 'Tie: these players currently share the highest individual point total.'}
        </p>
      )}

      <div className={`motm-winners${winners.length > 1 ? ' is-tie' : ''}`}>
        {winners.map((player) => (
          <WinnerCard key={player.playerId} player={player} featured={winners.length === 1} />
        ))}
      </div>

      {(award.ranking || []).length > 1 && (
        <ol className="motm-ranking">
          {award.ranking.map((player, index) => (
            <li key={player.playerId}>
              <span className="motm-rank">{index + 1}</span>
              <Link to={manOfTheTournamentPlayerPath(player.playerId)} className="motm-player-link">
                {player.playerName}
              </Link>
              <span className="motm-rank-team">{player.teamName}</span>
              <strong>{player.totalPoints}</strong>
            </li>
          ))}
        </ol>
      )}
    </Card>
  )
}
