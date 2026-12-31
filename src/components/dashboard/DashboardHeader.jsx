import { CalendarDays } from 'lucide-react'
import { ROLE_LABELS } from '../../utils/authz.js'

function formatDashboardDate(date = new Date()) {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

export function DashboardHeader({ user, actions }) {
  const roleLabel = ROLE_LABELS[user?.role] || 'User'
  const displayName = user?.name || 'there'

  return (
    <section className="dashboard-hero">
      <div className="min-w-0">
        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
          Tournament operations
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <h1 className="break-words text-[1.65rem] font-semibold tracking-tight text-[var(--text-primary)] md:text-[1.9rem]">
            Welcome back, {displayName}
          </h1>
          <span className="rounded-full border border-[var(--card-border)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)]">
            {roleLabel}
          </span>
        </div>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--text-secondary)]">
          Overview of authorized tournaments, live scoring, and recent results.
        </p>
        <p className="mt-3 inline-flex items-center gap-2 text-sm text-[var(--text-secondary)]">
          <CalendarDays size={15} aria-hidden="true" />
          {formatDashboardDate()}
        </p>
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2 lg:justify-end">{actions}</div> : null}
    </section>
  )
}
