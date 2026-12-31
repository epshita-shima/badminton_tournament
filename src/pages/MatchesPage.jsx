import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { PageHeader } from '../components/common/PageHeader.jsx'
import { Card } from '../components/common/Card.jsx'
import { Button, ButtonLink } from '../components/common/Button.jsx'
import { EmptyState } from '../components/common/EmptyState.jsx'
import { SearchSelect } from '../components/common/SearchSelect.jsx'
import { MatchStatusBadge } from '../components/matches/MatchStatusBadge.jsx'
import { AssignMatchModal } from '../components/matches/AssignMatchModal.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useGetMatchesQuery, useCancelMatchMutation, useUpdateMatchStatusMutation } from '../features/matches/matchApi.js'
import { useGetTournamentsQuery } from '../features/tournaments/tournamentApi.js'
import { canManageTournaments } from '../utils/authz.js'
import { formatDisplayDate, formatDisplayTime } from '../utils/dates.js'
import { MATCH_STATUS_FILTERS, canAssignMatch, canEditMatch, matchCourtLabel, matchScorekeeperLabel, teamLeaderName } from '../utils/matches.js'
import { canOpenLiveScoring } from '../utils/scoring.js'
import { getRequestErrorMessage, showConfirmAlert, showErrorAlert, showSuccessAlert } from '../utils/alerts.js'

export function MatchesPage() {
  const { user } = useAuth()
  const canManage = canManageTournaments(user?.role)
  const [page, setPage] = useState(1)
  const [tournament, setTournament] = useState(null)
  const [status, setStatus] = useState('')
  const [assigningMatch, setAssigningMatch] = useState(null)
  const [assignOpen, setAssignOpen] = useState(false)
  const { data: tournamentData } = useGetTournamentsQuery({ page: 1, limit: 50 })
  const { data, isLoading, isError } = useGetMatchesQuery({
    page,
    limit: 8,
    tournamentId: tournament?.value || '',
    status,
  })
  const [cancelMatch] = useCancelMatchMutation()
  const [updateMatchStatus] = useUpdateMatchStatusMutation()

  const tournamentOptions = useMemo(
    () => (tournamentData?.items || []).map((item) => ({ value: item.id, label: item.name })),
    [tournamentData],
  )

  async function handleReady(match) {
    const confirmation = await showConfirmAlert({
      title: 'Mark match as ready?',
      message: `${match.matchCode} will move from Scheduled to Ready.`,
      confirmButtonText: 'Mark Ready',
    })
    if (!confirmation.isConfirmed) return

    try {
      await updateMatchStatus({ matchId: match.id, status: 'ready' }).unwrap()
      await showSuccessAlert({ title: 'Match updated', message: `${match.matchCode} is now Ready.` })
    } catch (error) {
      await showErrorAlert({ title: 'Unable to update match', message: getRequestErrorMessage(error, 'Unable to update match.') })
    }
  }

  async function handleCancel(match) {
    const confirmation = await showConfirmAlert({
      title: 'Cancel this match?',
      message: `${match.matchCode} will be cancelled and kept in match history.`,
      confirmButtonText: 'Cancel Match',
    })
    if (!confirmation.isConfirmed) return

    try {
      await cancelMatch(match.id).unwrap()
      await showSuccessAlert({ title: 'Match cancelled', message: `${match.matchCode} remains in match history.` })
    } catch (error) {
      await showErrorAlert({ title: 'Unable to cancel match', message: getRequestErrorMessage(error, 'Unable to cancel match.') })
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Matches"
        title="Matches"
        description="Create, schedule, and manage tournament matches."
        actions={
          canManage ? (
            <>
              <Button
                variant="secondary"
                onClick={() => {
                  setAssigningMatch(null)
                  setAssignOpen(true)
                }}
              >
                Assign Match
              </Button>
              <ButtonLink to="/matches/new" icon={Plus}>Create Match</ButtonLink>
            </>
          ) : null
        }
      />

      <Card padded={false} className="overflow-hidden">
        <div className="grid gap-3 px-5 py-5 md:grid-cols-2 md:px-6">
          <SearchSelect
            inputId="match-tournament-filter"
            options={tournamentOptions}
            value={tournament}
            placeholder="Search tournaments"
            onChange={(option) => {
              setTournament(option)
              setPage(1)
            }}
          />
          <div className="flex flex-wrap gap-2">
            {MATCH_STATUS_FILTERS.map((filter) => (
              <Button
                key={filter.label}
                type="button"
                size="sm"
                variant={status === filter.value ? 'primary' : 'light'}
                split={false}
                onClick={() => {
                  setStatus(filter.value)
                  setPage(1)
                }}
              >
                {filter.label}
              </Button>
            ))}
          </div>
        </div>

        {isLoading && <p className="ui-loading px-5 md:px-6">Loading matches...</p>}
        {isError && <p className="px-5 pb-5 text-sm text-[var(--error)] md:px-6">Unable to load matches.</p>}
        {!isLoading && data?.items?.length === 0 && (
          <div className="px-5 pb-5 md:px-6">
            <EmptyState title="No matches found." description="Create a match after selecting a tournament with registered teams." />
          </div>
        )}

        {data?.items?.length > 0 && (
          <div className="ui-table-wrap">
            <table className="ui-table">
              <thead>
                <tr>
                  <th>Match</th>
                  <th>Tournament</th>
                  <th>Team A</th>
                  <th>Team B</th>
                  <th>Team A Leader</th>
                  <th>Team B Leader</th>
                  <th>Date</th>
                  <th>Start Time</th>
                  <th>Court</th>
                  <th>Scorekeeper</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((match) => (
                  <tr key={match.id}>
                    <td className="font-medium">{match.matchCode}</td>
                    <td>{match.tournamentName}</td>
                    <td>{match.teamA?.name || '—'}</td>
                    <td>{match.teamB?.name || '—'}</td>
                    <td>{teamLeaderName(match.teamA)}</td>
                    <td>{teamLeaderName(match.teamB)}</td>
                    <td className="date">{formatDisplayDate(match.matchDate)}</td>
                    <td>{formatDisplayTime(match.startTime)}</td>
                    <td>{matchCourtLabel(match)}</td>
                    <td>{matchScorekeeperLabel(match)}</td>
                    <td><MatchStatusBadge status={match.status} /></td>
                    <td>
                      <div className="flex flex-wrap gap-2">
                        <ButtonLink to={`/matches/${match.id}`} variant="light" size="sm">View</ButtonLink>
                        {canOpenLiveScoring(user, match) && (
                          <ButtonLink to={`/matches/${match.id}/live`} variant="gold" size="sm">Score</ButtonLink>
                        )}
                        <ButtonLink to={`/live-scoreboard/${match.id}`} variant="secondary" size="sm">Viewer</ButtonLink>
                        {canManage && canEditMatch(match) && (
                          <ButtonLink to={`/matches/${match.id}/edit`} variant="secondary" size="sm">Edit</ButtonLink>
                        )}
                        {canManage && canAssignMatch(match) && (
                          <Button
                            type="button"
                            variant="gold"
                            size="sm"
                            split={false}
                            onClick={() => {
                              setAssigningMatch(match)
                              setAssignOpen(true)
                            }}
                          >
                            {match.courtId ? 'Change Assignment' : 'Assign'}
                          </Button>
                        )}
                        {canManage && match.status === 'scheduled' && (
                          <Button type="button" variant="gold" size="sm" split={false} onClick={() => handleReady(match)}>
                            Ready
                          </Button>
                        )}
                        {canManage && ['scheduled', 'ready'].includes(match.status) && (
                          <Button type="button" variant="danger" size="sm" split={false} onClick={() => handleCancel(match)}>
                            Cancel
                          </Button>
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

      <AssignMatchModal
        open={assignOpen}
        match={assigningMatch}
        onClose={() => {
          setAssignOpen(false)
          setAssigningMatch(null)
        }}
      />
    </div>
  )
}
