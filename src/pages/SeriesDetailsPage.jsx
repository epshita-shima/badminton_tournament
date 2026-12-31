import { useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { PageHeader } from '../components/common/PageHeader.jsx'
import { ButtonLink } from '../components/common/Button.jsx'
import { SeriesSummary } from '../components/scoring/SeriesSummary.jsx'
import { useGetSeriesQuery } from '../features/series/seriesApi.js'
import { useAuth } from '../hooks/useAuth.js'
import { canOpenConsolePath } from '../utils/navigationMeta.js'
import { seriesStatusLabel } from '../utils/scoring.js'

export function SeriesDetailsPage() {
  const { seriesId } = useParams()
  const { user } = useAuth()
  const { data, isLoading, isError } = useGetSeriesQuery(seriesId)
  const series = data?.series

  if (isLoading) {
    return <p className="ui-loading">Loading series...</p>
  }

  if (isError || !series) {
    return <p className="text-sm text-[var(--error)]">Unable to load this series.</p>
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Series"
        title={series.seriesCode}
        description={`${series.teamA?.name || 'Team A'} vs ${series.teamB?.name || 'Team B'} · ${seriesStatusLabel(series.status)}`}
        actions={
          <ButtonLink
            to={canOpenConsolePath(user?.role, '/series') ? '/series' : '/'}
            variant="light"
            icon={ArrowLeft}
          >
            {canOpenConsolePath(user?.role, '/series') ? 'Back to Series' : 'Back to Dashboard'}
          </ButtonLink>
        }
      />
      <SeriesSummary series={series} currentMatchId={series.currentMatchId} showActions />
    </div>
  )
}
