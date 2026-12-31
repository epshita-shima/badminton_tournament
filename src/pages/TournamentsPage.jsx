import { useState } from 'react'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { PageHeader } from '../components/common/PageHeader.jsx'
import { Card } from '../components/common/Card.jsx'
import { Button, ButtonLink } from '../components/common/Button.jsx'
import { EmptyState } from '../components/common/EmptyState.jsx'
import { StatusBadge } from '../components/tournaments/StatusBadge.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useGetTournamentsQuery } from '../features/tournaments/tournamentApi.js'
import { canManageTournaments } from '../utils/authz.js'
import { formatDisplayDate, formatDisplayDateTime } from '../utils/dates.js'
import { TOURNAMENT_STATUS_LABELS, TOURNAMENT_STATUSES, isReadOnlyTournament } from '../utils/tournaments.js'

export function TournamentsPage() {
  const { user } = useAuth()
  const canManage = canManageTournaments(user?.role)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const { data, isLoading, isError } = useGetTournamentsQuery({ page, limit: 8, search, status })

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Tournaments"
        title="Tournaments"
        description="Create tournaments, review schedules, and manage authorized administrators."
        actions={
          canManage ? (
            <ButtonLink to="/tournaments/new" icon={Plus}>
              Create tournament
            </ButtonLink>
          ) : null
        }
      />

      <Card padded={false} className="overflow-hidden">
        <div className="grid gap-3 px-5 py-5 md:grid-cols-2 md:px-6">
          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
            placeholder="Search by tournament name"
            className="ui-input"
          />
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value)
              setPage(1)
            }}
            className="ui-select"
          >
            <option value="">All statuses</option>
            {TOURNAMENT_STATUSES.map((item) => (
              <option key={item} value={item}>
                {TOURNAMENT_STATUS_LABELS[item]}
              </option>
            ))}
          </select>
        </div>

        {isLoading && <p className="ui-loading px-5 md:px-6">Loading tournaments...</p>}
        {isError && <p className="px-5 pb-5 text-sm text-[var(--error)] md:px-6">Unable to load tournaments.</p>}
        {!isLoading && data?.items?.length === 0 && (
          <div className="px-5 pb-5 md:px-6">
            <EmptyState title="No tournaments match the current filters." description="Adjust the search or status filter to find a tournament." />
          </div>
        )}

        {data?.items?.length > 0 && (
          <div className="ui-table-wrap">
            <table className="ui-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Venue</th>
                  <th>Date</th>
                  <th>Registration</th>
                  <th>Status</th>
                  <th>Admins</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((item) => (
                  <tr key={item.id}>
                    <td className="font-medium">{item.name}</td>
                    <td>{item.venue}</td>
                    <td className="date">{formatDisplayDate(item.tournamentDate)}</td>
                    <td className="date">
                      {formatDisplayDate(item.registrationStartDate)} – {formatDisplayDate(item.registrationEndDate)}
                    </td>
                    <td>
                      <StatusBadge status={item.status} />
                    </td>
                    <td>
                      {item.assignedAdmins?.length
                        ? item.assignedAdmins.map((admin) => admin.name).join(', ')
                        : '—'}
                    </td>
                    <td className="date">{formatDisplayDateTime(item.createdAt)}</td>
                    <td>
                      <div className="flex gap-2">
                        <ButtonLink to={`/tournaments/${item.id}`} variant="light" size="sm">
                          View
                        </ButtonLink>
                        {canManage && !isReadOnlyTournament(item.status) && (
                          <ButtonLink to={`/tournaments/${item.id}/edit`} variant="secondary" size="sm">
                            Edit
                          </ButtonLink>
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
