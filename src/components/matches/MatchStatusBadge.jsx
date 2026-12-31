import { MATCH_STATUS_LABELS } from '../../utils/matches.js'

const STATUS_CLASS = {
  scheduled: 'bg-[var(--hover-bg)] text-[var(--text-secondary)]',
  ready: 'bg-[var(--highlight-muted)] text-[var(--highlight-text)]',
  live: 'bg-[var(--live-bg)] text-[var(--live)]',
  completed: 'bg-[var(--success-bg)] text-[var(--success)]',
  cancelled: 'bg-[var(--error-bg)] text-[var(--error)]',
}

export function MatchStatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[0.7rem] font-semibold tracking-wide ${STATUS_CLASS[status] || STATUS_CLASS.scheduled}`}
    >
      {MATCH_STATUS_LABELS[status] || status}
    </span>
  )
}
