import { Crown } from 'lucide-react'
import { ButtonLink } from '../common/Button.jsx'
import { PlayerAvatar } from './PlayerAvatar.jsx'

export function PublicPlayerCard({ player }) {
  const isLeader = Boolean(player.currentTeam?.isLeader)

  return (
    <article className="public-player-card">
      <div className="public-player-photo">
        <div className="public-avatar-wrap">
          <PlayerAvatar player={player} size="xl" />
          {isLeader && (
            <span className="broadcast-crown" title="Team leader" aria-label="Team leader">
              <Crown size={12} strokeWidth={2.2} aria-hidden="true" />
            </span>
          )}
        </div>
      </div>
      <h2 className="public-player-name">{player.name}</h2>
      <p className="public-player-team">{player.currentTeam?.name || 'No current team'}</p>
      <p className="public-player-meta">
        {player.tournaments?.length
          ? player.tournaments.map((tournament) => tournament.name).join(' · ')
          : 'No tournament'}
      </p>
      <div className="public-player-stats">
        <div>
          <span>Points</span>
          <strong>{player.totalPoints ?? 0}</strong>
        </div>
        <div>
          <span>Matches</span>
          <strong>{player.matchesPlayed ?? 0}</strong>
        </div>
        <div>
          <span>Status</span>
          <strong>{player.isActive ? 'Active' : 'Inactive'}</strong>
        </div>
      </div>
      <ButtonLink to={`/players/${player.id}`} className="mt-4 w-full" variant="secondary">
        View Profile
      </ButtonLink>
    </article>
  )
}
