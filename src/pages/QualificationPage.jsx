import { useMemo, useState } from 'react'
import { PageHeader } from '../components/common/PageHeader.jsx'
import { Card } from '../components/common/Card.jsx'
import { Button, ButtonLink } from '../components/common/Button.jsx'
import { EmptyState } from '../components/common/EmptyState.jsx'
import { SearchSelect } from '../components/common/SearchSelect.jsx'
import { FormField } from '../components/common/FormField.jsx'
import { QualificationStatusBadge } from '../components/qualification/QualificationStatusBadge.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useGetTournamentsQuery } from '../features/tournaments/tournamentApi.js'
import {
  useChangeTeamQualificationMutation,
  useGetQualificationHistoryQuery,
  useGetTeamMatchHistoryQuery,
  useGetTournamentQualificationQuery,
  useRestoreTeamQualificationMutation,
} from '../features/qualification/qualificationApi.js'
import { canManageTournaments } from '../utils/authz.js'
import { formatDisplayDate, formatDisplayDateTime } from '../utils/dates.js'
import { qualificationStatusLabel } from '../utils/qualification.js'
import { getRequestErrorMessage, showConfirmAlert, showErrorAlert, showSuccessAlert } from '../utils/alerts.js'

export function QualificationPage() {
  const { user } = useAuth()
  const canManageRole = canManageTournaments(user?.role)
  const [tournament, setTournament] = useState(null)
  const [selectedTeamId, setSelectedTeamId] = useState('')
  const tournamentId = tournament?.value || ''
  const { data: tournamentData } = useGetTournamentsQuery({ page: 1, limit: 50 })
  const { data, isLoading, isError } = useGetTournamentQualificationQuery(tournamentId, { skip: !tournamentId })
  const { data: historyData } = useGetQualificationHistoryQuery(
    { tournamentId, teamId: selectedTeamId },
    { skip: !tournamentId },
  )
  const { data: matchHistoryData } = useGetTeamMatchHistoryQuery(
    { tournamentId, teamId: selectedTeamId },
    { skip: !tournamentId || !selectedTeamId },
  )
  const [changeQualification, changeState] = useChangeTeamQualificationMutation()
  const [restoreQualification, restoreState] = useRestoreTeamQualificationMutation()

  const tournamentOptions = useMemo(
    () => (tournamentData?.items || []).map((item) => ({ value: item.id, label: item.name })),
    [tournamentData],
  )
  const canManage = Boolean(canManageRole && data?.permissions?.canManage)
  const pending = changeState.isLoading || restoreState.isLoading
  const selectedTeam = data?.standings?.find((team) => team.teamId === selectedTeamId) || null

  async function handleStatusChange(team, status) {
    const confirmation = await showConfirmAlert({
      title: `Mark ${team.teamName} as ${qualificationStatusLabel(status)}?`,
      message: 'This decision is recorded in the qualification history and does not change completed match results.',
      confirmButtonText: `Mark ${qualificationStatusLabel(status)}`,
      inputPlaceholder: 'Optional reason or notes',
    })
    if (!confirmation.isConfirmed) return

    try {
      await changeQualification({
        tournamentId,
        teamId: team.teamId,
        status,
        reason: confirmation.value || '',
      }).unwrap()
      await showSuccessAlert({
        title: 'Qualification updated',
        message: `${team.teamName} is now ${qualificationStatusLabel(status)}.`,
      })
    } catch (error) {
      await showErrorAlert({
        title: 'Unable to update qualification',
        message: getRequestErrorMessage(error, 'Unable to update qualification.'),
      })
    }
  }

  async function handleRestore(team) {
    const confirmation = await showConfirmAlert({
      title: `Restore ${team.teamName}?`,
      message: 'The previous qualification status will be restored, and the correction will be added to the audit history.',
      confirmButtonText: 'Restore Status',
      inputPlaceholder: 'Optional reason or notes',
    })
    if (!confirmation.isConfirmed) return

    try {
      await restoreQualification({
        tournamentId,
        teamId: team.teamId,
        reason: confirmation.value || '',
      }).unwrap()
      await showSuccessAlert({
        title: 'Status restored',
        message: `${team.teamName} was restored to the previous qualification status.`,
      })
    } catch (error) {
      await showErrorAlert({
        title: 'Unable to restore status',
        message: getRequestErrorMessage(error, 'Unable to restore status.'),
      })
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Qualification"
        title="Qualification"
        description="Review standings and manually qualify, eliminate, or withdraw teams. Next-round matches are created separately in Match Management."
      />

      <Card>
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <FormField id="qualification-tournament" label="Tournament" required>
            <SearchSelect
              inputId="qualification-tournament"
              options={tournamentOptions}
              value={tournament}
              placeholder="Select tournament"
              onChange={(option) => {
                setTournament(option)
                setSelectedTeamId('')
              }}
            />
          </FormField>
          {tournamentId && (
            <ButtonLink to="/matches/new" variant="secondary">
              Create next-round match
            </ButtonLink>
          )}
        </div>
      </Card>

      {!tournamentId && (
        <EmptyState
          title="Select a tournament"
          description="Standings, qualification status, and next-round preparation will appear after a tournament is selected."
        />
      )}

      {tournamentId && isLoading && <p className="ui-loading">Loading qualification standings...</p>}
      {tournamentId && isError && <p className="text-sm text-[var(--error)]">Unable to load qualification data.</p>}

      {data && (
        <>
          <Card padded={false} className="overflow-hidden">
            <div className="px-5 py-5 md:px-6">
              <h2 className="text-lg font-semibold tracking-tight">Team standings</h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Played, won, and lost totals come from completed matches only. Qualification is never assigned automatically.
              </p>
            </div>
            {data.standings.length === 0 ? (
              <div className="px-5 pb-5 md:px-6">
                <EmptyState title="No teams in this tournament." description="Register teams before managing qualification." />
              </div>
            ) : (
              <div className="ui-table-wrap">
                <table className="ui-table">
                  <thead>
                    <tr>
                      <th>Team</th>
                      <th>Played</th>
                      <th>Won</th>
                      <th>Lost</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.standings.map((team) => (
                      <tr key={team.teamId} className={selectedTeamId === team.teamId ? 'is-selected' : ''}>
                        <td className="font-medium">{team.teamName}</td>
                        <td className="num">{team.played}</td>
                        <td className="num">{team.won}</td>
                        <td className="num">{team.lost}</td>
                        <td>
                          <QualificationStatusBadge status={team.qualificationStatus} />
                        </td>
                        <td>
                          <div className="flex flex-wrap gap-2">
                            <Button type="button" variant="light" size="sm" onClick={() => setSelectedTeamId(team.teamId)}>
                              History
                            </Button>
                            {canManage && (
                              <>
                                <Button
                                  type="button"
                                  size="sm"
                                  disabled={pending || !team.canQualify || team.qualificationStatus === 'qualified'}
                                  onClick={() => handleStatusChange(team, 'qualified')}
                                >
                                  Qualify
                                </Button>
                                <Button
                                  type="button"
                                  variant="danger"
                                  size="sm"
                                  disabled={pending || team.qualificationStatus === 'eliminated'}
                                  onClick={() => handleStatusChange(team, 'eliminated')}
                                >
                                  Eliminate
                                </Button>
                                <Button
                                  type="button"
                                  variant="secondary"
                                  size="sm"
                                  disabled={pending || team.qualificationStatus === 'withdrawn'}
                                  onClick={() => handleStatusChange(team, 'withdrawn')}
                                >
                                  Withdraw
                                </Button>
                                <Button
                                  type="button"
                                  variant="gold"
                                  size="sm"
                                  disabled={pending || team.qualificationStatus === 'pending'}
                                  onClick={() => handleRestore(team)}
                                >
                                  Restore
                                </Button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          <div className="grid gap-4 xl:grid-cols-2">
            <Card>
              <h2 className="text-lg font-semibold tracking-tight">Completed match history</h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                {selectedTeam ? `${selectedTeam.teamName} match results` : 'Select History on a team to review its matches.'}
              </p>
              {selectedTeam && (
                <div className="mt-4 ui-table-wrap">
                  <table className="ui-table">
                    <thead>
                      <tr>
                        <th>Match</th>
                        <th>Opponent</th>
                        <th>Date</th>
                        <th>Result</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(matchHistoryData?.matches || []).map((match) => (
                        <tr key={match.id}>
                          <td>{match.matchCode}</td>
                          <td>{match.opponent?.name || '—'}</td>
                          <td className="date">{formatDisplayDate(match.matchDate)}</td>
                          <td className="capitalize">{match.result}</td>
                        </tr>
                      ))}
                      {(matchHistoryData?.matches || []).length === 0 && (
                        <tr>
                          <td colSpan={4}>No matches recorded for this team.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>

            <Card>
              <h2 className="text-lg font-semibold tracking-tight">Qualified teams</h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Review qualified teams, then create the next round manually in Match Management.
              </p>
              {data.qualifiedTeams.length === 0 ? (
                <div className="mt-4">
                  <EmptyState title="No qualified teams yet." description="Qualify teams after reviewing completed results." />
                </div>
              ) : (
                <ul className="mt-4 space-y-2">
                  {data.qualifiedTeams.map((team) => (
                    <li key={team.teamId} className="flex items-center justify-between rounded-xl border border-[var(--border)] px-3 py-2.5 text-sm">
                      <span className="font-medium">{team.teamName}</span>
                      <span className="text-[var(--text-secondary)]">
                        {team.won}–{team.lost}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-4">
                <ButtonLink to="/matches/new">Open Match Management</ButtonLink>
              </div>
            </Card>
          </div>

          <Card padded={false} className="overflow-hidden">
            <div className="px-5 py-5 md:px-6">
              <h2 className="text-lg font-semibold tracking-tight">Qualification history</h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Every qualification, elimination, withdrawal, and restore is kept. Records are never deleted.
              </p>
            </div>
            <div className="ui-table-wrap">
              <table className="ui-table">
                <thead>
                  <tr>
                    <th>Team</th>
                    <th>Previous</th>
                    <th>New</th>
                    <th>Action</th>
                    <th>Reason</th>
                    <th>Changed by</th>
                    <th>When</th>
                  </tr>
                </thead>
                <tbody>
                  {(historyData?.items || []).map((item) => (
                    <tr key={item.id}>
                      <td>{item.teamName}</td>
                      <td className="capitalize">{item.previousStatus}</td>
                      <td className="capitalize">{item.newStatus}</td>
                      <td className="capitalize">{item.action.replace('_', ' ')}</td>
                      <td>{item.reason || '—'}</td>
                      <td>{item.changedBy?.name || '—'}</td>
                      <td className="date">{formatDisplayDateTime(item.changedAt)}</td>
                    </tr>
                  ))}
                  {(historyData?.items || []).length === 0 && (
                    <tr>
                      <td colSpan={7}>No qualification decisions recorded yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </div>
  )
}
