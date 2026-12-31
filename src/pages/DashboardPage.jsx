import { DashboardAwardSection } from '../components/dashboard/DashboardAwardSection.jsx'
import { DashboardHeader } from '../components/dashboard/DashboardHeader.jsx'
import { DashboardKpiGrid } from '../components/dashboard/DashboardKpiGrid.jsx'
import { DashboardQuickActions } from '../components/dashboard/DashboardQuickActions.jsx'
import { LiveMatchesSection } from '../components/dashboard/LiveMatchesSection.jsx'
import { RecentResultsSection } from '../components/dashboard/RecentResultsSection.jsx'
import { TeamPerformanceSection } from '../components/dashboard/TeamPerformanceSection.jsx'
import { TournamentOverviewSection } from '../components/dashboard/TournamentOverviewSection.jsx'
import { TournamentPointsSection } from '../components/dashboard/TournamentPointsSection.jsx'
import { UpcomingMatchesSection } from '../components/dashboard/UpcomingMatchesSection.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useGetDashboardSummaryQuery } from '../features/dashboard/dashboardApi.js'

export function DashboardPage() {
  const { user } = useAuth()
  const { data, isLoading, isError, isFetching } = useGetDashboardSummaryQuery(undefined, {
    pollingInterval: 15000,
    refetchOnFocus: true,
    refetchOnMountOrArgChange: true,
  })

  return (
    <div className="dashboard-page space-y-6">
      <DashboardHeader user={user} />
      <DashboardQuickActions role={user?.role} />

      {isLoading && <p className="ui-loading">Loading dashboard overview...</p>}
      {isError && <p className="text-sm text-[var(--error)]">Unable to load dashboard overview.</p>}

      <TournamentPointsSection overviewTournaments={data?.tournaments || []} />

      {data && (
        <>
          <DashboardKpiGrid kpis={data.kpis} />
          {isFetching && !isLoading ? (
            <p className="text-xs text-[var(--text-secondary)]">Refreshing live dashboard data...</p>
          ) : null}

          <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
            <LiveMatchesSection matches={data.liveMatches} canScore={Boolean(data.permissions?.canScore)} />
            <TournamentOverviewSection tournaments={data.tournaments} />
          </div>

          <div className="grid items-start gap-4 xl:grid-cols-2">
            <UpcomingMatchesSection matches={data.upcomingMatches} />
            <RecentResultsSection results={data.recentResults} />
          </div>

          <TeamPerformanceSection teams={data.teams} />
        </>
      )}

      <DashboardAwardSection />
    </div>
  )
}
