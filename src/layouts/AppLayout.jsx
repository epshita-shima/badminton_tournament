import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { ConsoleBreadcrumbs } from '../components/layout/ConsoleBreadcrumbs.jsx'
import { Header } from '../components/layout/Header.jsx'
import { Sidebar } from '../components/layout/Sidebar.jsx'

export function AppLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[var(--bg-secondary)] focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <div className="flex min-h-screen">
        <Sidebar
          open={sidebarOpen}
          collapsed={sidebarCollapsed}
          onClose={() => setSidebarOpen(false)}
          onToggleCollapse={() => setSidebarCollapsed((current) => !current)}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <Header onMenuClick={() => setSidebarOpen(true)} />
          <main id="main-content" className="flex-1 px-4 py-6 md:px-7 lg:px-8 lg:py-8">
            <ConsoleBreadcrumbs />
            {children || <Outlet />}
          </main>
        </div>
      </div>
    </div>
  )
}
