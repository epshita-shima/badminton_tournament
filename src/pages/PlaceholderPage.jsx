import { PageHeader } from '../components/common/PageHeader.jsx'
import { Card } from '../components/common/Card.jsx'
import { EmptyState } from '../components/common/EmptyState.jsx'

export function PlaceholderPage({ title, description }) {
  const isLive = title === 'Live Scoreboard'

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={isLive ? 'Match control' : 'Module'} title={title} description={description} />
      {isLive ? (
        <div className="ui-scoreboard">
          <p className="ui-scoreboard-kicker">Live scoreboard</p>
          <div className="grid gap-6 md:grid-cols-[1fr_auto_1fr] md:items-center">
            <div>
              <p className="text-xs uppercase tracking-[0.14em] text-[var(--text-secondary)]">Home</p>
              <p className="mt-2 text-2xl font-semibold text-[var(--text-primary)]">Awaiting assignment</p>
            </div>
            <p className="ui-scoreboard-score text-center">—</p>
            <div className="md:text-right">
              <p className="text-xs uppercase tracking-[0.14em] text-[var(--text-secondary)]">Away</p>
              <p className="mt-2 text-2xl font-semibold text-[var(--text-primary)]">Awaiting assignment</p>
            </div>
          </div>
          <p className="text-sm leading-6 text-[var(--text-secondary)]">
            Live scoring will appear here once matches are assigned. No match data is available yet.
          </p>
        </div>
      ) : (
        <Card>
          <EmptyState
            title="This section is not available yet."
            description="This section is a navigation placeholder for Step 01. Business logic and live data will be introduced after the foundation is approved."
          />
        </Card>
      )}
    </div>
  )
}
