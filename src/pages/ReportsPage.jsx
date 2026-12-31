import { useMemo, useState } from 'react'
import { Download, Printer } from 'lucide-react'
import { PageHeader } from '../components/common/PageHeader.jsx'
import { Card } from '../components/common/Card.jsx'
import { Button } from '../components/common/Button.jsx'
import { EmptyState } from '../components/common/EmptyState.jsx'
import { DateField } from '../components/common/DateField.jsx'
import { SearchSelect } from '../components/common/SearchSelect.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import {
  useGetMatchScheduleReportQuery,
  useGetReportTeamsQuery,
  useGetReportTournamentsQuery,
  useGetTeamReportQuery,
} from '../features/reports/reportApi.js'
import { canManageTournaments } from '../utils/authz.js'
import { formatDisplayDate, formatDisplayDateTime, formatDisplayTime } from '../utils/dates.js'
import { MATCH_STATUS_FILTERS } from '../utils/matches.js'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api'

function statusLabel(status) {
  if (!status) return ''
  return status.charAt(0).toUpperCase() + status.slice(1)
}

async function downloadPdf(path, token, filename) {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    credentials: 'include',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  if (!response.ok) {
    throw new Error('Unable to download the PDF report.')
  }
  const blob = await response.blob()
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export function ReportsPage() {
  useDocumentTitle('Reports')
  const { user, accessToken } = useAuth()
  const canExport = canManageTournaments(user?.role)
  const canViewTeamReport = user?.role !== 'scorekeeper'
  const [reportType, setReportType] = useState('matches')
  const [tournament, setTournament] = useState(null)
  const [team, setTeam] = useState(null)
  const [player, setPlayer] = useState(null)
  const [status, setStatus] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [downloadError, setDownloadError] = useState('')

  const { data: tournamentData } = useGetReportTournamentsQuery()
  const { data: teamData } = useGetReportTeamsQuery(tournament?.value || '', {
    skip: !tournament?.value,
  })

  const matchFilters = {
    tournamentId: tournament?.value || '',
    teamId: team?.value || '',
    status,
    dateFrom,
    dateTo,
  }
  const teamFilters = {
    tournamentId: tournament?.value || '',
    teamId: team?.value || '',
    playerId: player?.value || '',
  }

  const matchReport = useGetMatchScheduleReportQuery(matchFilters, {
    skip: reportType !== 'matches' || !tournament?.value,
  })
  const teamReport = useGetTeamReportQuery(teamFilters, {
    skip: reportType !== 'teams' || !tournament?.value || !team?.value,
  })

  const tournamentOptions = useMemo(
    () => (tournamentData?.items || []).map((item) => ({ value: item.id, label: item.name })),
    [tournamentData],
  )
  const teamOptions = useMemo(
    () => (teamData?.items || []).map((item) => ({ value: item.id, label: item.name })),
    [teamData],
  )
  const selectedTeam = (teamData?.items || []).find((item) => item.id === team?.value)
  const playerOptions = useMemo(
    () => (selectedTeam?.players || []).map((item) => ({ value: item.id, label: item.name })),
    [selectedTeam],
  )

  async function handleDownload() {
    setDownloadError('')
    try {
      if (reportType === 'matches') {
        const params = new URLSearchParams(Object.entries(matchFilters).filter(([, value]) => value))
        await downloadPdf(`/v1/reports/matches/pdf?${params.toString()}`, accessToken, 'match-schedule-results.pdf')
      } else {
        const params = new URLSearchParams(Object.entries(teamFilters).filter(([, value]) => value))
        await downloadPdf(`/v1/reports/teams/pdf?${params.toString()}`, accessToken, 'team-report.pdf')
      }
    } catch (error) {
      setDownloadError(error.message)
    }
  }

  const generatedAt = reportType === 'matches' ? matchReport.data?.report?.generatedAt : teamReport.data?.report?.generatedAt

  return (
    <div className="reports-page space-y-6">
      <PageHeader
        eyebrow="Reports"
        title="Reports"
        description="Generate match schedules, results, and team performance reports."
        actions={
          <>
            {canExport && (
              <>
                <Button variant="secondary" icon={Download} onClick={handleDownload} title="Download PDF">
                  PDF Download
                </Button>
                <Button variant="light" icon={Printer} onClick={() => window.print()} title="Print report">
                  Print
                </Button>
              </>
            )}
          </>
        }
      />

      <Card className="no-print">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          <label className="block">
            <span className="ui-label">Report</span>
            <select
              className="ui-select"
              value={reportType}
              onChange={(event) => {
                setReportType(event.target.value)
                setPlayer(null)
              }}
            >
              <option value="matches">Match Schedule & Results</option>
              {canViewTeamReport && <option value="teams">Team Report</option>}
            </select>
          </label>
          <label className="block">
            <span className="ui-label">Tournament</span>
            <SearchSelect
              inputId="report-tournament"
              options={tournamentOptions}
              value={tournament}
              onChange={(value) => {
                setTournament(value)
                setTeam(null)
                setPlayer(null)
              }}
              placeholder="Select tournament"
            />
          </label>
          <label className="block">
            <span className="ui-label">Team</span>
            <SearchSelect
              inputId="report-team"
              options={teamOptions}
              value={team}
              onChange={(value) => {
                setTeam(value)
                setPlayer(null)
              }}
              placeholder={reportType === 'teams' ? 'Select team' : 'All teams'}
              isDisabled={!tournament}
            />
          </label>
          {reportType === 'matches' && (
            <>
              <label className="block">
                <span className="ui-label">Match Status</span>
                <select className="ui-select" value={status} onChange={(event) => setStatus(event.target.value)}>
                  <option value="">All active statuses</option>
                  {MATCH_STATUS_FILTERS.filter((item) => item.value).map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block" htmlFor="report-date-from">
                <span className="ui-label">Date From</span>
                <DateField
                  id="report-date-from"
                  value={dateFrom}
                  onChange={setDateFrom}
                  placeholder="Select start date"
                  max={dateTo}
                  clearable
                />
              </label>
              <label className="block" htmlFor="report-date-to">
                <span className="ui-label">Date To</span>
                <DateField
                  id="report-date-to"
                  value={dateTo}
                  onChange={setDateTo}
                  placeholder="Select end date"
                  min={dateFrom}
                  clearable
                />
              </label>
            </>
          )}
          {reportType === 'teams' && (
            <label className="block">
              <span className="ui-label">Player</span>
              <SearchSelect
                inputId="report-player"
                options={playerOptions}
                value={player}
                onChange={setPlayer}
                placeholder="All players"
                isDisabled={!team}
              />
            </label>
          )}
        </div>
        {downloadError && <p className="mt-3 text-sm text-[var(--error)]">{downloadError}</p>}
      </Card>

      <div className="report-print-area">
        <div className="report-print-header">
          <h2>{reportType === 'matches' ? 'Match Schedule & Results' : 'Team Report'}</h2>
          <p>Tournament: {tournament?.label || 'Select a tournament'}</p>
          {team?.label && <p>Team: {team.label}</p>}
          {generatedAt && <p>Generated: {formatDisplayDateTime(generatedAt)}</p>}
        </div>

        {reportType === 'matches' && !tournament && (
          <EmptyState title="Select a tournament." description="Choose a tournament to load the match schedule and results." />
        )}
        {reportType === 'matches' && tournament && matchReport.isLoading && <p className="ui-loading">Loading match report...</p>}
        {reportType === 'matches' && matchReport.isError && (
          <p className="text-sm text-[var(--error)]">Unable to load the match report.</p>
        )}
        {reportType === 'matches' && matchReport.data?.report && (
          <Card padded={false} className="overflow-hidden">
            {(matchReport.data.report.rows || []).length === 0 ? (
              <div className="p-5">
                <EmptyState title="No matches found." description="No matches match the selected filters." />
              </div>
            ) : (
              <div className="ui-table-wrap">
                <table className="ui-table report-table">
                  <thead>
                    <tr>
                      <th>SL No.</th>
                      <th>Match Number</th>
                      <th>Team A Name</th>
                      <th>Team A Player 1</th>
                      <th>Team A Player 2</th>
                      <th>Team B Name</th>
                      <th>Team B Player 1</th>
                      <th>Team B Player 2</th>
                      <th>Match Date</th>
                      <th>Start Time</th>
                      <th>Court</th>
                      <th>Set 1 Score</th>
                      <th>Set 2 Score</th>
                      <th>Set 3 Score</th>
                      <th>Winning Team</th>
                      <th>Match Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {matchReport.data.report.rows.map((row) => (
                      <tr key={`${row.matchNumber}-${row.slNo}`}>
                        <td>{row.slNo}</td>
                        <td>{row.matchNumber}</td>
                        <td>{row.teamAName}</td>
                        <td>{row.teamAPlayer1 || '-'}</td>
                        <td>{row.teamAPlayer2 || '-'}</td>
                        <td>{row.teamBName}</td>
                        <td>{row.teamBPlayer1 || '-'}</td>
                        <td>{row.teamBPlayer2 || '-'}</td>
                        <td>{row.matchDate ? formatDisplayDate(row.matchDate) : '-'}</td>
                        <td>{row.startTime ? formatDisplayTime(row.startTime) : '-'}</td>
                        <td>{row.court || '-'}</td>
                        <td>{row.set1Score}</td>
                        <td>{row.set2Score}</td>
                        <td>{row.set3Score}</td>
                        <td>{row.winningTeam || '-'}</td>
                        <td>{statusLabel(row.matchStatus)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        )}

        {reportType === 'teams' && (!tournament || !team) && (
          <EmptyState title="Select a tournament and team." description="Choose a team to load the team report." />
        )}
        {reportType === 'teams' && teamReport.isLoading && <p className="ui-loading">Loading team report...</p>}
        {reportType === 'teams' && teamReport.isError && (
          <p className="text-sm text-[var(--error)]">Unable to load the team report.</p>
        )}
        {reportType === 'teams' && teamReport.data?.report && (
          <div className="space-y-4">
            <Card>
              <h3 className="text-lg font-semibold">Team Information</h3>
              <dl className="mt-4 grid gap-3 text-sm md:grid-cols-2 xl:grid-cols-3">
                <div><dt className="ui-label">Team Name</dt><dd>{teamReport.data.report.team.name}</dd></div>
                <div><dt className="ui-label">Tournament Name</dt><dd>{teamReport.data.report.team.tournamentName}</dd></div>
                <div><dt className="ui-label">Team Leader</dt><dd>{teamReport.data.report.team.leader || '-'}</dd></div>
                <div><dt className="ui-label">Player 1</dt><dd>{teamReport.data.report.team.player1 || '-'}</dd></div>
                <div><dt className="ui-label">Player 2</dt><dd>{teamReport.data.report.team.player2 || '-'}</dd></div>
                <div><dt className="ui-label">Registration Date</dt><dd>{teamReport.data.report.team.registrationDate ? formatDisplayDate(teamReport.data.report.team.registrationDate) : '-'}</dd></div>
              </dl>
            </Card>
            <Card>
              <h3 className="text-lg font-semibold">Team Performance</h3>
              <dl className="mt-4 grid gap-3 text-sm md:grid-cols-2 xl:grid-cols-4">
                <div><dt className="ui-label">Matches Played</dt><dd>{teamReport.data.report.performance.matchesPlayed}</dd></div>
                <div><dt className="ui-label">Matches Won</dt><dd>{teamReport.data.report.performance.matchesWon}</dd></div>
                <div><dt className="ui-label">Matches Lost</dt><dd>{teamReport.data.report.performance.matchesLost}</dd></div>
                <div><dt className="ui-label">Tournament Points</dt><dd>{teamReport.data.report.performance.tournamentPoints}</dd></div>
                <div><dt className="ui-label">Sets Won</dt><dd>{teamReport.data.report.performance.setsWon}</dd></div>
                <div><dt className="ui-label">Sets Lost</dt><dd>{teamReport.data.report.performance.setsLost}</dd></div>
                <div><dt className="ui-label">Total Points Scored</dt><dd>{teamReport.data.report.performance.totalPointsScored}</dd></div>
                <div><dt className="ui-label">Total Points Conceded</dt><dd>{teamReport.data.report.performance.totalPointsConceded}</dd></div>
              </dl>
            </Card>
            <Card padded={false} className="overflow-hidden">
              <div className="px-5 py-4">
                <h3 className="text-lg font-semibold">Team Match History</h3>
              </div>
              <div className="ui-table-wrap">
                <table className="ui-table report-table">
                  <thead>
                    <tr>
                      <th>Match Number</th>
                      <th>Opponent Team</th>
                      <th>Match Date</th>
                      <th>Final Set Scores</th>
                      <th>Winning Team</th>
                      <th>Match Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(teamReport.data.report.history || []).map((row) => (
                      <tr key={row.matchNumber}>
                        <td>{row.matchNumber}</td>
                        <td>{row.opponentTeam}</td>
                        <td>{row.matchDate ? formatDisplayDate(row.matchDate) : '-'}</td>
                        <td>{row.finalSetScores}</td>
                        <td>{row.winningTeam || '-'}</td>
                        <td>{statusLabel(row.matchStatus)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
