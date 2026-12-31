import { qualificationStatusLabel } from '../../utils/qualification.js'

const STATUS_CLASS = {
  pending: 'bg-[var(--hover-bg)] text-[var(--text-secondary)]',
  qualified: 'bg-[var(--success-bg)] text-[var(--success)]',
  eliminated: 'bg-[var(--error-bg)] text-[var(--error)]',
  withdrawn: 'bg-[var(--highlight-muted)] text-[var(--highlight-text)]',
}

export function QualificationStatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[0.7rem] font-semibold tracking-wide ${STATUS_CLASS[status] || STATUS_CLASS.pending}`}
    >
      {qualificationStatusLabel(status)}
    </span>
  )
}
