import { Link, NavLink, Outlet } from 'react-router-dom'
import { Logo } from '../components/common/Logo.jsx'
import { ThemeToggle } from '../components/common/ThemeToggle.jsx'
import { ButtonLink } from '../components/common/Button.jsx'
import { useAuth } from '../hooks/useAuth.js'

export function PublicLayout({ children }) {
  const { isAuthenticated } = useAuth()

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <header className="border-b border-[var(--border)] bg-[var(--header-bg)]">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4">
          <Link to="/" className="min-w-0">
            <Logo />
          </Link>
          <nav className="flex items-center gap-2 sm:gap-3" aria-label="Public">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium ${
                  isActive ? 'bg-[var(--accent-muted)] text-[var(--accent)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`
              }
            >
              Dashboard
            </NavLink>
            <NavLink
              to="/players"
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium ${
                  isActive ? 'bg-[var(--accent-muted)] text-[var(--accent)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`
              }
            >
              Players
            </NavLink>
            <ThemeToggle />
            {isAuthenticated ? (
              <ButtonLink to="/tournaments" variant="light" size="sm">
                Console
              </ButtonLink>
            ) : (
              <ButtonLink to="/login" variant="light" size="sm">
                Sign in
              </ButtonLink>
            )}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-[1200px] px-4 py-6 md:py-8">
        {children || <Outlet />}
      </main>
    </div>
  )
}
