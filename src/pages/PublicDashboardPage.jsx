import { PageHeader } from '../components/common/PageHeader.jsx'
import { DashboardAwardSection } from '../components/dashboard/DashboardAwardSection.jsx'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

export function PublicDashboardPage() {
  useDocumentTitle('Dashboard')
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Public dashboard"
        title="Tournament awards"
        description="View the current top scorer for active tournaments and the Man of the Tournament after a tournament is completed."
      />
      <DashboardAwardSection />
    </div>
  )
}
