import { useParams } from 'react-router-dom'
import { ArrowLeft, Pencil } from 'lucide-react'
import { PageHeader } from '../components/common/PageHeader.jsx'
import { Card } from '../components/common/Card.jsx'
import { ButtonLink } from '../components/common/Button.jsx'
import { PlayerAvatar } from '../components/players/PlayerAvatar.jsx'
import { useGetTeamQuery } from '../features/teams/teamApi.js'
import { useAuth } from '../hooks/useAuth.js'
import { canManageTournaments } from '../utils/authz.js'
import { formatDisplayDateTime } from '../utils/dates.js'
import { TeamLeaderBadge } from '../components/teams/TeamLeaderBadge.jsx'
import { isTeamLeader } from '../utils/teamLeader.js'
import { canOpenConsolePath } from '../utils/navigationMeta.js'

export function TeamDetailsPage() {
  const { teamId } = useParams()
  const { user } = useAuth()
  const { data, isLoading, isError } = useGetTeamQuery(teamId)
  const team = data?.team

  if (isLoading) return <p className="ui-loading">Loading team...</p>
  if (isError || !team) return <p className="text-sm text-[var(--error)]">Unable to load this team.</p>

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Teams"
        title={team.name}
        description={`${team.tournamentName} · ${team.registrationStatus}`}
        actions={
          <>
            <ButtonLink
              to={canOpenConsolePath(user?.role, '/teams') ? '/teams' : '/'}
              variant="light"
              icon={ArrowLeft}
            >
              {canOpenConsolePath(user?.role, '/teams') ? 'Back to Teams' : 'Back to Dashboard'}
            </ButtonLink>
            {canManageTournaments(user?.role) && (
              <ButtonLink to={`/teams/${team.id}/edit`} icon={Pencil}>Edit</ButtonLink>
            )}
          </>
        }
      />

      <Card>
        <p className="text-sm text-[var(--text-secondary)]">Registered {formatDisplayDateTime(team.createdAt)}</p>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {team.players.map((player, index) => (
          <Card key={player.id}>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">Player {index + 1}</p>
              {isTeamLeader(team, player) && <TeamLeaderBadge />}
            </div>
            <div className="mt-4 flex items-center gap-3">
              <PlayerAvatar player={player} size="lg" />
              <div>
                <p className="font-semibold">{player.name}</p>
                <p className="text-sm text-[var(--text-secondary)]">{player.department || 'No department'}</p>
              </div>
            </div>
            <dl className="mt-4 space-y-2 text-sm">
              <div>Employee ID: {player.employeeId || '—'}</div>
              <div>Phone: {player.phone || '—'}</div>
            </dl>
          </Card>
        ))}
      </div>
    </div>
  )
}
