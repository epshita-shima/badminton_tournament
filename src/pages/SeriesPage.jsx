import { useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import { PageHeader } from '../components/common/PageHeader.jsx'
import { Card } from '../components/common/Card.jsx'
import { ButtonLink } from '../components/common/Button.jsx'
import { EmptyState } from '../components/common/EmptyState.jsx'
import { SearchSelect } from '../components/common/SearchSelect.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useGetSeriesListQuery } from '../features/series/seriesApi.js'
import { useGetTournamentsQuery } from '../features/tournaments/tournamentApi.js'
import { canManageTournaments } from '../utils/authz.js'
import { formatDisplayDate, formatDisplayTime } from '../utils/dates.js'
import { seriesStatusLabel } from '../utils/scoring.js'

export function SeriesPage() {
  const { user } = useAuth()
  const canManage = canManageTournaments(user?.role)
  const [tournament, setTournament] = useState(null)
  const { data: tournamentData } = useGetTournamentsQuery({ page: 1, limit: 50 })
  const { data, isLoading, isError } = useGetSeriesListQuery({
    page: 1,
    limit: 20,
    tournamentId: tournament?.value || '',
  })
  const tournamentOptions = useMemo(
    () => (tournamentData?.items || []).map((item) => ({ value: item.id, label: item.name })),
    [tournamentData],
  )
  const items = data?.items || []

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Series"
        title="Series"
        description="Each series contains two teams and three Best-of-3 matches on one court."
        actions={canManage ? <ButtonLink to="/series/new" icon={Plus}>Create Series</ButtonLink> : null}
      />

      <Card padded={false} className="overflow-hidden">
        <div className="px-5 py-5 md:px-6">
          <SearchSelect
            inputId="series-tournament-filter"
            options={tournamentOptions}
            value={tournament}
            placeholder="Search tournaments"
            onChange={setTournament}
          />
        </div>
        {isLoading && <p className="ui-loading px-5 pb-5">Loading series...</p>}
        {isError && <p className="px-5 pb-5 text-sm text-[var(--error)]">Unable to load series.</p>}
        {!isLoading && items.length === 0 && (
          <div className="px-5 pb-5">
            <EmptyState title="No series yet." description="Create a series to prepare three matches automatically." />
          </div>
        )}
        {items.length > 0 && (
          <div className="ui-table-wrap">
            <table className="ui-table">
              <thead>
                <tr>
                  <th>Series</th>
                  <th>Teams</th>
                  <th>Court</th>
                  <th>Schedule</th>
                  <th>Match wins</th>
                  <th>Status</th>
                  <th>Series tournament points</th>
                </tr>
              </thead>
              <tbody>
                {items.map((series) => (
                  <tr key={series.id}>
                    <td>
                      <ButtonLink to={`/series/${series.id}`} variant="light" size="sm">
                        {series.seriesCode}
                      </ButtonLink>
                    </td>
                    <td>
                      {series.teamA?.name} vs {series.teamB?.name}
                    </td>
                    <td>{series.court?.name || '—'}</td>
                    <td>
                      {formatDisplayDate(series.matchDate)} · {formatDisplayTime(series.startTime)}
                    </td>
                    <td className="num">
                      {series.teamAMatchWins}–{series.teamBMatchWins}
                    </td>
                    <td>{seriesStatusLabel(series.status)}</td>
                    <td className="num">
                      {series.teamATournamentPoints}–{series.teamBTournamentPoints}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
