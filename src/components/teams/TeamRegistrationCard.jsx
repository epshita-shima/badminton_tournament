import { Trash2 } from 'lucide-react'
import { Card } from '../common/Card.jsx'
import { Button } from '../common/Button.jsx'
import { FormField } from '../common/FormField.jsx'
import { PlayerSlot } from './PlayerSlot.jsx'

export function TeamRegistrationCard({
  team,
  index,
  canRemove,
  selectedIds,
  errors = {},
  onNameChange,
  onPlayerChange,
  onLeaderChange,
  onRemove,
}) {
  const accent = index % 2 === 0 ? 'var(--accent)' : 'var(--highlight)'

  return (
    <Card className="p-4 md:p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em]" style={{ color: accent }}>
          {team.label}
        </p>
        {canRemove && (
          <Button type="button" variant="light" size="sm" split={false} icon={Trash2} onClick={onRemove}>
            Remove
          </Button>
        )}
      </div>

      <FormField id={`${team.id}-name`} label={`${team.label} Name`} required error={errors.name} className="mt-3">
        <input
          id={`${team.id}-name`}
          value={team.name}
          onChange={(event) => onNameChange(event.target.value)}
          className="ui-input"
          maxLength={120}
          aria-invalid={Boolean(errors.name) || undefined}
          aria-required="true"
        />
      </FormField>

      <div className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-3">
        <p className="text-sm font-semibold text-[var(--text-primary)]">
          Team Leader
          <span className="ui-required" aria-hidden="true">
            {' '}
            *
          </span>
        </p>
        <p className="mt-1 text-xs leading-5 text-[var(--text-secondary)]">
          Choose one of the two players below. Selecting a leader clears the other choice for this team only.
        </p>
      </div>

      <div className="mt-3 grid gap-3">
        <PlayerSlot
          compact
          label="Player 1"
          inputId={`${team.id}-player-1`}
          value={team.players[0]}
          onChange={(player) => onPlayerChange(0, player)}
          disabledPlayerIds={selectedIds}
          error={errors.players?.[0]}
          leaderGroup={`${team.id}-leader`}
          isLeader={team.leaderIndex === 0}
          onLeaderSelect={() => onLeaderChange(0)}
        />
        <PlayerSlot
          compact
          label="Player 2"
          inputId={`${team.id}-player-2`}
          value={team.players[1]}
          onChange={(player) => onPlayerChange(1, player)}
          disabledPlayerIds={selectedIds}
          error={errors.players?.[1]}
          leaderGroup={`${team.id}-leader`}
          isLeader={team.leaderIndex === 1}
          onLeaderSelect={() => onLeaderChange(1)}
        />
      </div>
      {errors.leader && (
        <p className="ui-field-error mt-3" role="alert">
          {errors.leader}
        </p>
      )}
    </Card>
  )
}
