import { Card } from './Card.jsx'

const TONE_CLASS = {
  default: 'bg-[var(--hover-bg)] text-[var(--text-primary)]',
  gold: 'bg-[var(--highlight-muted)] text-[var(--highlight-text)]',
  red: 'bg-[var(--accent-muted)] text-[var(--accent)]',
}

export function StatCard({ label, value, hint, icon: Icon, tone = 'default' }) {
  return (
    <Card className="dashboard-kpi-card flex min-h-[7.5rem] items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-secondary)]">{label}</p>
        <p className="mt-3 text-[1.85rem] font-semibold tracking-tight text-[var(--text-primary)] md:text-[2.05rem]">{value}</p>
        <p className="mt-2 text-xs leading-5 text-[var(--text-secondary)]">{hint}</p>
      </div>
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${TONE_CLASS[tone] || TONE_CLASS.default}`}>
        <Icon size={18} />
      </div>
    </Card>
  )
}
