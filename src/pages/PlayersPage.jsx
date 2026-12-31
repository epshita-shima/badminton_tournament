import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Trash2 } from 'lucide-react'
import { PageHeader } from '../components/common/PageHeader.jsx'
import { Card } from '../components/common/Card.jsx'
import { Button, ButtonLink } from '../components/common/Button.jsx'
import { EmptyState } from '../components/common/EmptyState.jsx'
import { SearchSelect } from '../components/common/SearchSelect.jsx'
import { PlayerAvatar } from '../components/players/PlayerAvatar.jsx'
import { useDeletePlayerMutation, useGetPlayersQuery } from '../features/players/playerApi.js'
import { useGetTournamentsQuery } from '../features/tournaments/tournamentApi.js'
import { useAuth } from '../hooks/useAuth.js'
import { canManageTournaments } from '../utils/authz.js'
import { resolveMediaUrl } from '../utils/media.js'
import { getRequestErrorMessage, showDeletePlayerAlert, showSuccessAlert } from '../utils/alerts.js'

export function PlayersPage() {
  const { user } = useAuth()
  const canManage = canManageTournaments(user?.role)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [employeeId, setEmployeeId] = useState('')
  const [phone, setPhone] = useState('')
  const [department, setDepartment] = useState(null)
  const [tournament, setTournament] = useState(null)
  const { data: tournamentData } = useGetTournamentsQuery({ page: 1, limit: 50 })
  const { data, isLoading, isError } = useGetPlayersQuery({
    page,
    limit: 8,
    search,
    employeeId,
    phone,
    department: department?.value || '',
    tournamentId: tournament?.value || '',
  })
  const [deletePlayer] = useDeletePlayerMutation()
  const [deletingId, setDeletingId] = useState('')
  const totalPages = data?.pagination?.pages || 1

  if (page > totalPages) {
    setPage(totalPages)
  }

  async function handleDelete(player) {
    if (deletingId) {
      return
    }

    const confirmation = await showDeletePlayerAlert({
      player,
      imageUrl: resolveMediaUrl(player.profileImage),
      onConfirm: async () => {
        setDeletingId(player.id)
        try {
          await deletePlayer(player.id).unwrap()
        } catch (error) {
          throw new Error(getRequestErrorMessage(error, 'Unable to delete player.'))
        } finally {
          setDeletingId('')
        }
      },
    })

    if (!confirmation.isConfirmed) {
      return
    }

    await showSuccessAlert({
      title: 'Player deleted',
      message: `${player.name} was permanently deleted.`,
    })
  }

  const departmentOptions = useMemo(
    () => (data?.departments || []).map((item) => ({ value: item, label: item })),
    [data],
  )
  const tournamentOptions = useMemo(
    () => (tournamentData?.items || []).map((item) => ({ value: item.id, label: item.name })),
    [tournamentData],
  )

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Players"
        title="Players"
        description="Search registered players, review profiles, and keep tournament rosters accurate."
        actions={
          <>
            <ButtonLink to="/players" variant="light">Public directory</ButtonLink>
            {canManage ? <ButtonLink to="/teams/register">Team Registration</ButtonLink> : null}
          </>
        }
      />

      <Card padded={false} className="overflow-hidden">
        <div className="grid gap-3 px-5 py-5 md:grid-cols-2 xl:grid-cols-5 md:px-6">
          <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} placeholder="Search by player name" className="ui-input" />
          <input value={employeeId} onChange={(event) => { setEmployeeId(event.target.value); setPage(1) }} placeholder="Search by Employee ID" className="ui-input" />
          <input value={phone} onChange={(event) => { setPhone(event.target.value); setPage(1) }} placeholder="Search by phone number" className="ui-input" />
          <SearchSelect
            inputId="player-department"
            options={departmentOptions}
            value={department}
            placeholder="Department"
            onChange={(option) => { setDepartment(option); setPage(1) }}
          />
          <SearchSelect
            inputId="player-tournament"
            options={tournamentOptions}
            value={tournament}
            placeholder="Tournament"
            onChange={(option) => { setTournament(option); setPage(1) }}
          />
        </div>

        {isLoading && <p className="ui-loading px-5 md:px-6">Loading players...</p>}
        {isError && <p className="px-5 pb-5 text-sm text-[var(--error)] md:px-6">Unable to load players.</p>}
        {!isLoading && data?.items?.length === 0 && (
          <div className="px-5 pb-5 md:px-6">
            <EmptyState title="No players match the current filters." description="Adjust the search or register teams to add players." />
          </div>
        )}

        {data?.items?.length > 0 && (
          <div className="ui-table-wrap">
            <table className="ui-table">
              <thead>
                <tr>
                  <th>Player</th>
                  <th>Employee ID</th>
                  <th>Phone</th>
                  <th>Department</th>
                  <th>Registration</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((player) => (
                  <tr key={player.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <PlayerAvatar player={player} />
                        <span className="font-medium">{player.name}</span>
                      </div>
                    </td>
                    <td>{player.employeeId || '—'}</td>
                    <td>{player.phone || '—'}</td>
                    <td>{player.department || '—'}</td>
                    <td>
                      {player.registrations?.length
                        ? player.registrations.map((item) => `${item.teamName} · ${item.tournamentName}`).join(', ')
                        : 'Not registered'}
                    </td>
                    <td>
                      <div className="flex flex-wrap gap-2">
                        <ButtonLink to={`/manage/players/${player.id}`} variant="light" size="sm">View</ButtonLink>
                        {canManage && <ButtonLink to={`/manage/players/${player.id}/edit`} variant="secondary" size="sm">Edit</ButtonLink>}
                        {canManage && (
                          <Button
                            variant="danger"
                            size="sm"
                            icon={Trash2}
                            iconOnly
                            className="player-delete-btn"
                            title="Delete Player"
                            disabled={Boolean(deletingId)}
                            aria-label={`Delete ${player.name}`}
                            onClick={() => handleDelete(player)}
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
