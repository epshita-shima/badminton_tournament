import { useParams } from 'react-router-dom'
import { ArrowLeft, Pencil } from 'lucide-react'
import { PageHeader } from '../components/common/PageHeader.jsx'
import { Card } from '../components/common/Card.jsx'
import { ButtonLink } from '../components/common/Button.jsx'
import { PlayerAvatar } from '../components/players/PlayerAvatar.jsx'
import { useGetPlayerQuery } from '../features/players/playerApi.js'
import { useAuth } from '../hooks/useAuth.js'
import { canManageTournaments } from '../utils/authz.js'
import { canOpenConsolePath } from '../utils/navigationMeta.js'

export function PlayerDetailsPage() {
  const { playerId } = useParams()
  const { user } = useAuth()
  const { data, isLoading, isError } = useGetPlayerQuery(playerId)
  const player = data?.player

  if (isLoading) return <p className="ui-loading">Loading player...</p>
  if (isError || !player) return <p className="text-sm text-[var(--error)]">Unable to load this player.</p>

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Players"
        title={player.name}
        description="Player profile and tournament registration history."
        actions={
          <>
            <ButtonLink
              to={canOpenConsolePath(user?.role, '/manage/players') ? '/manage/players' : '/players'}
              variant="light"
              icon={ArrowLeft}
            >
              Back to Players
            </ButtonLink>
            {canManageTournaments(user?.role) && (
              <ButtonLink to={`/manage/players/${player.id}/edit`} icon={Pencil}>Edit</ButtonLink>
            )}
          </>
        }
      />

      <Card>
        <div className="flex items-center gap-4">
          <PlayerAvatar player={player} size="lg" />
          <div>
            <p className="text-lg font-semibold">{player.name}</p>
            <p className="text-sm text-[var(--text-secondary)]">{player.department || 'No department'}</p>
          </div>
        </div>
        <dl className="mt-6 grid gap-4 md:grid-cols-2">
          <div>
            <dt className="text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]">Employee ID</dt>
            <dd className="mt-1">{player.employeeId || '—'}</dd>
          </div>
          <div>
            <dt className="text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]">Phone</dt>
            <dd className="mt-1">{player.phone || '—'}</dd>
          </div>
        </dl>
      </Card>

      <Card>
        <h2 className="text-lg font-semibold tracking-tight">Registrations</h2>
        <div className="mt-4 space-y-2">
          {player.registrations?.length ? (
            player.registrations.map((item) => (
              <div key={`${item.teamId}-${item.tournamentId}`} className="rounded-xl border border-[var(--border)] px-3 py-2.5 text-sm">
                {item.teamName} · {item.tournamentName}
              </div>
            ))
          ) : (
            <p className="text-sm text-[var(--text-secondary)]">This player is not registered in an active team.</p>
          )}
        </div>
      </Card>
    </div>
  )
}
