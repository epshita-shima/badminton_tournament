import { TOURNAMENT_STATUS_LABELS } from '../../utils/tournaments.js'

const STATUS_CLASS = {
  draft: 'bg-[var(--hover-bg)] text-[var(--text-secondary)]',
  upcoming: 'bg-[var(--highlight-muted)] text-[var(--highlight-text)]',
  registration: 'bg-[var(--success-bg)] text-[var(--success)]',
  ongoing: 'bg-[var(--live-bg)] text-[var(--live)]',
  completed: 'bg-[var(--highlight-muted)] text-[var(--highlight-text)]',
  cancelled: 'bg-[var(--error-bg)] text-[var(--error)]',
}

export function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[0.7rem] font-semibold tracking-wide ${STATUS_CLASS[status] || STATUS_CLASS.draft}`}
    >
      {TOURNAMENT_STATUS_LABELS[status] || status}
    </span>
  )
}
