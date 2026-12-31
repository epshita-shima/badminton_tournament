import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { PageHeader } from '../components/common/PageHeader.jsx'
import { Card } from '../components/common/Card.jsx'
import { Button, ButtonLink } from '../components/common/Button.jsx'
import { EmptyState } from '../components/common/EmptyState.jsx'
import { SearchSelect } from '../components/common/SearchSelect.jsx'
import { CourtFormModal } from '../components/courts/CourtFormModal.jsx'
import { CourtStatusBadge } from '../components/courts/CourtStatusBadge.jsx'
import { MatchStatusBadge } from '../components/matches/MatchStatusBadge.jsx'
import { useAuth } from '../hooks/useAuth.js'
import {
  useCreateCourtMutation,
  useGetCourtOverviewQuery,
  useGetCourtsQuery,
  useUpdateCourtMutation,
  useUpdateCourtStatusMutation,
} from '../features/courts/courtApi.js'
import { canManageTournaments } from '../utils/authz.js'
import { canOpenLiveScoring } from '../utils/scoring.js'
import { formatDisplayTime } from '../utils/dates.js'
import { getRequestErrorMessage, showConfirmAlert, showErrorAlert, showSuccessAlert } from '../utils/alerts.js'

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
]

export function CourtsPage() {
  const { user } = useAuth()
  const canManage = canManageTournaments(user?.role)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState(null)
  const [editingCourt, setEditingCourt] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const { data: overviewData, isLoading: overviewLoading } = useGetCourtOverviewQuery()
  const { data, isLoading, isError } = useGetCourtsQuery({
    page,
    limit: 8,
    search,
    status: status?.value || '',
  })
  const [createCourt, { isLoading: isCreating }] = useCreateCourtMutation()
  const [updateCourt, { isLoading: isUpdating }] = useUpdateCourtMutation()
  const [updateCourtStatus] = useUpdateCourtStatusMutation()

  const overviewItems = useMemo(() => overviewData?.items || [], [overviewData])

  async function handleSave(form) {
    try {
      if (editingCourt) {
        await updateCourt({ courtId: editingCourt.id, ...form }).unwrap()
        await showSuccessAlert({ title: 'Court updated', message: `${form.name} was updated successfully.` })
      } else {
        await createCourt(form).unwrap()
        await showSuccessAlert({ title: 'Court created', message: `${form.name} is ready for match assignment.` })
      }
      setFormOpen(false)
      setEditingCourt(null)
    } catch (error) {
      await showErrorAlert({
        title: editingCourt ? 'Unable to update court' : 'Unable to create court',
        message: getRequestErrorMessage(error, 'Unable to save court.'),
      })
    }
  }

  async function handleStatus(court) {
    const nextStatus = court.status === 'active' ? 'inactive' : 'active'
    const confirmation = await showConfirmAlert({
      title: nextStatus === 'inactive' ? 'Deactivate this court?' : 'Activate this court?',
      message:
        nextStatus === 'inactive'
          ? `${court.name} will stop receiving new assignments. Existing match history will remain.`
          : `${court.name} will become available for match assignment.`,
      confirmButtonText: nextStatus === 'inactive' ? 'Deactivate' : 'Activate',
    })
    if (!confirmation.isConfirmed) return

    try {
      await updateCourtStatus({ courtId: court.id, status: nextStatus }).unwrap()
      await showSuccessAlert({
        title: 'Court updated',
        message: `${court.name} is now ${nextStatus}.`,
      })
    } catch (error) {
      await showErrorAlert({
        title: 'Unable to update court',
        message: getRequestErrorMessage(error, 'Unable to update court.'),
      })
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Courts"
        title="Courts"
        description="Create courts, review availability, and keep match assignments organized."
        actions={
          canManage ? (
            <Button
              icon={Plus}
              onClick={() => {
                setEditingCourt(null)
                setFormOpen(true)
              }}
            >
              Create Court
            </Button>
          ) : null
        }
      />

      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">Court Overview</h2>
        {overviewLoading && <p className="ui-loading">Loading court overview...</p>}
        {!overviewLoading && overviewItems.length === 0 && (
          <EmptyState title="No active courts." description="Create an active court to start assigning matches." />
        )}
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {overviewItems.map((item) => (
            <Card key={item.court.id}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-[var(--text-secondary)]">{item.court.code}</p>
                  <h3 className="mt-1 text-lg font-semibold">{item.court.name}</h3>
                </div>
                <CourtStatusBadge status={item.state} />
              </div>
              {item.currentMatch ? (
                <div className="mt-4 space-y-2 text-sm">
                  <p className="font-medium">
                    {item.currentMatch.teamA?.name || 'Team A'} vs {item.currentMatch.teamB?.name || 'Team B'}
                  </p>
                  <p className="text-[var(--text-secondary)]">
                    {item.currentMatch.matchCode} · {item.currentMatch.tournamentName}
                  </p>
                  <p className="text-[var(--text-secondary)]">Start {formatDisplayTime(item.currentMatch.startTime)}</p>
                  <p className="text-[var(--text-secondary)]">
                    Scorekeeper: {item.currentMatch.assignedScorekeeper?.name || 'Not assigned'}
                  </p>
                  <MatchStatusBadge status={item.currentMatch.status} />
                  {item.currentMatch.liveScore && (
                    <p className="font-semibold text-[var(--highlight-text)]">
                      {item.currentMatch.liveScore.teamAScore} – {item.currentMatch.liveScore.teamBScore}
                      {item.currentMatch.liveScore.currentSet || item.currentMatch.liveScore.currentGame
                        ? ` · Set ${String(item.currentMatch.liveScore.currentSet || item.currentMatch.liveScore.currentGame).padStart(2, '0')}`
                        : ''}
                      {` · Sets ${item.currentMatch.liveScore.teamASetsWon ?? item.currentMatch.liveScore.teamAGamesWon ?? 0}–${item.currentMatch.liveScore.teamBSetsWon ?? item.currentMatch.liveScore.teamBGamesWon ?? 0}`}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2 pt-1">
                    {canOpenLiveScoring(user, item.currentMatch) && (
                      <ButtonLink to={`/matches/${item.currentMatch.id}/live`} size="sm">Live Scoring</ButtonLink>
                    )}
                    <ButtonLink to={`/live-scoreboard/${item.currentMatch.id}`} variant="secondary" size="sm">
                      Viewer
                    </ButtonLink>
                  </div>
                </div>
              ) : (
                <p className="mt-4 text-sm text-[var(--text-secondary)]">No current match assigned.</p>
              )}
            </Card>
          ))}
        </div>
      </div>

      <Card padded={false} className="overflow-hidden">
        <div className="grid gap-3 px-5 py-5 md:grid-cols-2 md:px-6">
          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
            placeholder="Search by court name or code"
            className="ui-input"
          />
          <SearchSelect
            inputId="court-status"
            options={STATUS_OPTIONS}
            value={status}
            placeholder="Status"
            onChange={(option) => {
              setStatus(option)
              setPage(1)
            }}
          />
        </div>

        {isLoading && <p className="ui-loading px-5 md:px-6">Loading courts...</p>}
        {isError && <p className="px-5 pb-5 text-sm text-[var(--error)] md:px-6">Unable to load courts.</p>}
        {!isLoading && data?.items?.length === 0 && (
          <div className="px-5 pb-5 md:px-6">
            <EmptyState title="No courts found." description="Create a court to support match assignment." />
          </div>
        )}

        {data?.items?.length > 0 && (
          <div className="ui-table-wrap">
            <table className="ui-table">
              <thead>
                <tr>
                  <th>Court</th>
                  <th>Code</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((court) => (
                  <tr key={court.id}>
                    <td className="font-medium">{court.name}</td>
                    <td>{court.code}</td>
                    <td>{court.description || '—'}</td>
                    <td><CourtStatusBadge status={court.status} /></td>
                    <td>
                      {canManage ? (
                        <div className="flex flex-wrap gap-2">
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              setEditingCourt(court)
                              setFormOpen(true)
                            }}
                          >
                            Edit
                          </Button>
                          <Button type="button" variant="light" size="sm" split={false} onClick={() => handleStatus(court)}>
                            {court.status === 'active' ? 'Deactivate' : 'Activate'}
                          </Button>
                        </div>
                      ) : (
                        '—'
                      )}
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

      <CourtFormModal
        open={formOpen}
        court={editingCourt}
        isSubmitting={isCreating || isUpdating}
        onClose={() => {
          setFormOpen(false)
          setEditingCourt(null)
        }}
        onSubmit={handleSave}
      />
    </div>
  )
}
