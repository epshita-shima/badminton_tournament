import { AppLayout } from '../../layouts/AppLayout.jsx'
import { PublicLayout } from '../../layouts/PublicLayout.jsx'
import { DashboardPage } from '../../pages/DashboardPage.jsx'
import { PublicDashboardPage } from '../../pages/PublicDashboardPage.jsx'
import { useAuth } from '../../hooks/useAuth.js'

export function DashboardRoute() {
  const { isAuthenticated, isBootstrapping } = useAuth()

  if (isBootstrapping) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-primary)] text-[var(--text-secondary)]">
        <p className="ui-loading">Restoring session...</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <PublicLayout>
        <PublicDashboardPage />
      </PublicLayout>
    )
  }

  return (
    <AppLayout>
      <DashboardPage />
    </AppLayout>
  )
}
