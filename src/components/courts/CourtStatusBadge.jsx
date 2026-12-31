const STATUS_CLASS = {
  active: 'bg-[var(--success-bg)] text-[var(--success)]',
  inactive: 'bg-[var(--error-bg)] text-[var(--error)]',
  available: 'bg-[var(--success-bg)] text-[var(--success)]',
  upcoming: 'bg-[var(--highlight-muted)] text-[var(--highlight-text)]',
  live: 'bg-[var(--live-bg)] text-[var(--live)]',
  completed: 'bg-[var(--hover-bg)] text-[var(--text-secondary)]',
}

const STATUS_LABELS = {
  active: 'Active',
  inactive: 'Inactive',
  available: 'Available',
  upcoming: 'Upcoming',
  live: 'Live',
  completed: 'Completed',
}

export function CourtStatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[0.7rem] font-semibold tracking-wide ${STATUS_CLASS[status] || STATUS_CLASS.available}`}
    >
      {STATUS_LABELS[status] || status}
    </span>
  )
}
