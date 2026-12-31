import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { PageHeader } from '../components/common/PageHeader.jsx'
import { Card } from '../components/common/Card.jsx'
import { Button, ButtonLink } from '../components/common/Button.jsx'
import { EmptyState } from '../components/common/EmptyState.jsx'
import { SearchSelect } from '../components/common/SearchSelect.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useDeleteTeamMutation, useGetTeamsQuery } from '../features/teams/teamApi.js'
import { useGetTournamentsQuery } from '../features/tournaments/tournamentApi.js'
import { canManageTournaments } from '../utils/authz.js'
import { formatDisplayDateTime } from '../utils/dates.js'
import { TeamLeaderBadge } from '../components/teams/TeamLeaderBadge.jsx'
import { isTeamLeader } from '../utils/teamLeader.js'
import { getRequestErrorMessage, showDeleteTeamAlert, showSuccessAlert } from '../utils/alerts.js'

const STATUS_OPTIONS = [
  { value: 'registered', label: 'Registered' },
  { value: 'withdrawn', label: 'Withdrawn' },
  { value: 'disqualified', label: 'Disqualified' },
]

export function TeamsPage() {
  const { user } = useAuth()
  const canManage = canManageTournaments(user?.role)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [tournament, setTournament] = useState(null)
  const [status, setStatus] = useState(null)
  const { data: tournamentData } = useGetTournamentsQuery({ page: 1, limit: 50 })
  const { data, isLoading, isError } = useGetTeamsQuery({
    page,
    limit: 8,
    search,
    tournamentId: tournament?.value || '',
    status: status?.value || '',
  })
  const [deleteTeam] = useDeleteTeamMutation()
  const [deletingId, setDeletingId] = useState('')
  const totalPages = data?.pagination?.pages || 1

  if (page > totalPages) {
    setPage(totalPages)
  }

  async function handleDelete(team) {
    if (deletingId) {
      return
    }

    const confirmation = await showDeleteTeamAlert({
      team,
      onConfirm: async () => {
        setDeletingId(team.id)
        try {
          await deleteTeam(team.id).unwrap()
        } catch (error) {
          throw new Error(getRequestErrorMessage(error, 'Unable to delete team.'))
        } finally {
          setDeletingId('')
        }
      },
    })

    if (!confirmation.isConfirmed) {
      return
    }

    await showSuccessAlert({
      title: 'Team deleted',
      message: `${team.name} was permanently deleted. Player records were kept.`,
    })
  }

  const tournamentOptions = useMemo(
    () => (tournamentData?.items || []).map((item) => ({ value: item.id, label: item.name })),
    [tournamentData],
  )

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Teams"
        title="Teams"
        description="Review registered teams, player pairs, and tournament assignments."
        actions={canManage ? <ButtonLink to="/teams/register">Team Registration</ButtonLink> : null}
      />

      <Card padded={false} className="overflow-hidden">
        <div className="grid gap-3 px-5 py-5 md:grid-cols-3 md:px-6">
          <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} placeholder="Search by team name" className="ui-input" />
          <SearchSelect
            inputId="team-tournament"
            options={tournamentOptions}
            value={tournament}
            placeholder="Tournament"
            onChange={(option) => { setTournament(option); setPage(1) }}
          />
          <SearchSelect
            inputId="team-status"
            options={STATUS_OPTIONS}
            value={status}
            placeholder="Status"
            onChange={(option) => { setStatus(option); setPage(1) }}
          />
        </div>

        {isLoading && <p className="ui-loading px-5 md:px-6">Loading teams...</p>}
        {isError && <p className="px-5 pb-5 text-sm text-[var(--error)] md:px-6">Unable to load teams.</p>}
        {!isLoading && data?.items?.length === 0 && (
          <div className="px-5 pb-5 md:px-6">
            <EmptyState title="No teams match the current filters." description="Register Team A and Team B to populate this list." />
          </div>
        )}

        {data?.items?.length > 0 && (
          <div className="ui-table-wrap">
            <table className="ui-table">
              <thead>
                <tr>
                  <th>Team</th>
                  <th>Tournament</th>
                  <th>Player 1</th>
                  <th>Player 2</th>
                  <th>Registered</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((team) => (
                  <tr key={team.id}>
                    <td className="font-medium">{team.name}</td>
                    <td>{team.tournamentName}</td>
                    <td>
                      <div className="flex flex-wrap items-center gap-2">
                        <span>{team.players[0]?.name || '—'}</span>
                        {isTeamLeader(team, team.players[0]) && <TeamLeaderBadge />}
                      </div>
                    </td>
                    <td>
                      <div className="flex flex-wrap items-center gap-2">
                        <span>{team.players[1]?.name || '—'}</span>
                        {isTeamLeader(team, team.players[1]) && <TeamLeaderBadge />}
                      </div>
                    </td>
                    <td className="date">{formatDisplayDateTime(team.createdAt)}</td>
                    <td className="capitalize">{team.registrationStatus}</td>
                    <td>
                      <div className="flex flex-wrap gap-2">
                        <ButtonLink to={`/teams/${team.id}`} variant="light" size="sm">View</ButtonLink>
                        {canManage && <ButtonLink to={`/teams/${team.id}/edit`} variant="secondary" size="sm">Edit</ButtonLink>}
                        {canManage && (
                          <Button
                            variant="danger"
                            size="sm"
                            icon={X}
                            iconOnly
                            className="team-delete-btn"
                            title="Delete Team"
                            disabled={Boolean(deletingId)}
                            aria-label={`Delete ${team.name}`}
                            onClick={() => handleDelete(team)}
                          />
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 px-5 py-4 md:px-6">
          <Button variant="light" size="sm" disabled={page <= 1} onClick={() => setPage((current) => current - 1)} icon={ChevronLeft}>
            Previous
          </Button>
          <p className="text-sm text-[var(--text-secondary)]">
            Page {data?.pagination?.page || 1} of {data?.pagination?.pages || 1}
          </p>
          <Button
            variant="light"
            size="sm"
            disabled={page >= (data?.pagination?.pages || 1)}
            onClick={() => setPage((current) => current + 1)}
            trailingIcon={ChevronRight}
          >
            Next
          </Button>
        </div>
      </Card>
    </div>
  )
}
