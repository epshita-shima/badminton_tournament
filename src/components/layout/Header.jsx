import { LogOut, Menu, UserRound } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { ThemeToggle } from '../common/ThemeToggle.jsx'
import { Button } from '../common/Button.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js'
import { useLogoutMutation } from '../../features/auth/authApi.js'
import { ROLE_LABELS } from '../../utils/authz.js'
import { getRouteMeta } from '../../utils/navigationMeta.js'

export function Header({ onMenuClick }) {
  const { user } = useAuth()
  const location = useLocation()
  const [logout, { isLoading }] = useLogoutMutation()
  const page = getRouteMeta(location.pathname)
  useDocumentTitle(page.title)

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--header-bg)]">
      <div className="flex h-16 items-center justify-between gap-4 px-4 md:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Button
            variant="light"
            iconOnly
            onClick={onMenuClick}
            className="lg:hidden"
            aria-label="Open navigation"
          >
            <Menu size={17} />
          </Button>
          <div className="min-w-0">
            <p className="truncate text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[var(--text-secondary)]">
              Operations console
            </p>
            <p className="truncate text-sm font-semibold text-[var(--text-primary)]">{page.title}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <div className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-2.5 text-[var(--text-primary)]">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--accent-muted)] text-[var(--accent)]">
              <UserRound size={15} />
            </span>
            <span className="hidden pr-1 text-sm font-medium md:inline">
              {user?.name || 'Account'}
              {user?.role ? ` · ${ROLE_LABELS[user.role]}` : ''}
            </span>
          </div>
          <Button variant="secondary" split={false} onClick={() => logout()} disabled={isLoading} icon={LogOut} aria-label={isLoading ? 'Signing out' : 'Logout'}>
            <span className="hidden md:inline">{isLoading ? 'Signing out...' : 'Logout'}</span>
          </Button>
        </div>
      </div>
    </header>
  )
}
