import { TeamLeaderBadge } from '../teams/TeamLeaderBadge.jsx'
import { isTeamLeader } from '../../utils/teamLeader.js'

export function TeamSelectOption({ team }) {
  return (
    <div className="py-1">
      <p className="text-sm font-medium text-[var(--text-primary)]">{team.name}</p>
      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
        {(team.players || []).map((player) => (
          <span key={player.id} className="inline-flex items-center gap-1">
            {player.name}
            {isTeamLeader(team, player) && <TeamLeaderBadge />}
          </span>
        ))}
      </div>
    </div>
  )
}
