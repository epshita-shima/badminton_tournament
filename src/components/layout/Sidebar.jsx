import { Link, useLocation } from 'react-router-dom'
import { PanelLeftClose, PanelLeftOpen, X } from 'lucide-react'
import { navigationGroups } from '../../routes/navigation.js'
import { cn } from '../../utils/cn.js'
import { useAuth } from '../../hooks/useAuth.js'
import { Logo } from '../common/Logo.jsx'
import { ROLE_LABELS } from '../../utils/authz.js'
import { isNavItemActive } from '../../utils/navigationMeta.js'

export function Sidebar({ open, collapsed = false, onClose, onToggleCollapse }) {
  const { user } = useAuth()
  const location = useLocation()

  return (
    <>
      <div
        className={cn(
          'fixed inset-0 z-40 bg-[var(--overlay)] transition-opacity lg:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex flex-col border-r border-[var(--sidebar-border)] bg-[var(--sidebar-bg)] text-[var(--sidebar-text)] transition-[width,transform] lg:sticky lg:top-0 lg:z-0 lg:h-screen lg:translate-x-0',
          collapsed ? 'w-[17rem] lg:w-[5.25rem]' : 'w-[17rem]',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className={cn('flex h-16 items-center border-b border-[var(--sidebar-border)]', collapsed ? 'justify-between px-5 lg:justify-center lg:px-3' : 'justify-between px-5')}>
          <div className={collapsed ? 'lg:hidden' : undefined}>
            <Logo tone="sidebar" />
          </div>
          {collapsed && (
            <div className="hidden lg:block">
              <Logo tone="sidebar" compact />
            </div>
          )}
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--sidebar-text)] hover:bg-[var(--sidebar-hover)] lg:hidden"
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-5" aria-label="Primary">
          {navigationGroups.map((group) => {
            const items = group.items.filter((item) => !item.roles || item.roles.includes(user?.role))
            if (!items.length) {
              return null
            }

            return (
              <div key={group.label}>
                <p className={cn('mb-2 px-3 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-[var(--sidebar-muted)]', collapsed && 'lg:hidden')}>
                  {group.label}
                </p>
                <div className="space-y-1">
                  {items.map((item) => {
                    const Icon = item.icon
                    const isActive = isNavItemActive(item.path, location.pathname)

                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={onClose}
                        title={collapsed ? item.label : undefined}
                        aria-current={isActive ? 'page' : undefined}
                        className={cn(
                          'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                          collapsed && 'lg:justify-center lg:px-0',
                          isActive
                            ? 'ui-nav-active'
                            : 'text-[var(--sidebar-muted)] hover:bg-[var(--sidebar-hover)] hover:text-[var(--sidebar-text)]',
                        )}
                      >
                        <Icon size={17} />
                        <span className={cn('flex-1', collapsed && 'lg:hidden')}>{item.label}</span>
                        {item.live && (
                          <span className={cn('h-1.5 w-1.5 rounded-full bg-[var(--highlight)]', collapsed && 'lg:hidden')} aria-hidden="true" />
                        )}
                      </Link>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </nav>

        <div className="border-t border-[var(--sidebar-border)] px-3 py-4">
          <button
            type="button"
            onClick={onToggleCollapse}
            className="mb-3 hidden w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm text-[var(--sidebar-muted)] hover:bg-[var(--sidebar-hover)] hover:text-[var(--sidebar-text)] lg:flex"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
            {!collapsed && <span>Collapse</span>}
          </button>
          <div className={cn(collapsed && 'lg:hidden')}>
            <p className="px-2 text-[0.68rem] uppercase tracking-[0.14em] text-[var(--sidebar-muted)]">Signed in</p>
            <p className="mt-1 px-2 text-sm font-medium text-[var(--sidebar-text)]">{user?.name || 'Guest'}</p>
            <p className="mt-0.5 px-2 text-xs text-[var(--sidebar-muted)]">
              {user?.role ? ROLE_LABELS[user.role] : 'No role'}
            </p>
          </div>
        </div>
      </aside>
    </>
  )
}
