import { useMemo, useState } from 'react'
import { UserPlus } from 'lucide-react'
import { Button } from '../common/Button.jsx'
import { SearchSelect } from '../common/SearchSelect.jsx'
import { FormField } from '../common/FormField.jsx'
import { PlayerAvatar } from '../players/PlayerAvatar.jsx'
import { AddPlayerModal } from '../players/AddPlayerModal.jsx'
import { useGetPlayersQuery } from '../../features/players/playerApi.js'
import { playerOptionLabel } from '../../utils/registration.js'
import { TeamLeaderBadge } from './TeamLeaderBadge.jsx'

export function PlayerSlot({
  label,
  inputId,
  value,
  onChange,
  disabledPlayerIds = [],
  error = '',
  compact = false,
  leaderGroup,
  isLeader = false,
  onLeaderSelect,
}) {
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const { data, isFetching } = useGetPlayersQuery({ page: 1, limit: 20, search, isActive: true })

  const options = useMemo(
    () =>
      (data?.items || [])
        .filter((player) => !disabledPlayerIds.includes(player.id) || player.id === value?.id)
        .map((player) => ({
          value: player.id,
          label: playerOptionLabel(player),
          player,
        })),
    [data, disabledPlayerIds, value],
  )

  const selected = value
    ? {
        value: value.id,
        label: playerOptionLabel(value),
        player: value,
      }
    : null

  return (
    <div className={`rounded-xl border bg-[var(--bg-elevated)] ${compact ? 'p-3' : 'p-4'} ${error ? 'border-[var(--error)]' : 'border-[var(--border)]'}`}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-[var(--text-primary)]">{label}</p>
        <Button type="button" variant="light" size="sm" split={false} icon={UserPlus} onClick={() => setModalOpen(true)}>
          Add New Player
        </Button>
      </div>

      <FormField id={inputId || label} label="Select player" required error={error}>
        <SearchSelect
          inputId={inputId || label}
          options={options}
          value={selected}
          isLoading={isFetching}
          placeholder="Search by name, Employee ID, or phone"
          noOptionsMessage="No players match this search."
          invalid={Boolean(error)}
          filterOption={() => true}
          onChange={(option) => onChange(option?.player || null)}
          onInputChange={(value, meta) => {
            if (meta.action === 'input-change') {
              setSearch(value)
            }
          }}
          formatOptionLabel={(option) => (
            <div className="flex items-center gap-2">
              <PlayerAvatar player={option.player} />
              <span>
                <span className="block text-sm">{option.player.name}</span>
                <span className="block text-xs text-[var(--text-secondary)]">
                  {[option.player.employeeId, option.player.phone, option.player.department].filter(Boolean).join(' · ') || 'No extra details'}
                </span>
              </span>
            </div>
          )}
        />
      </FormField>

      {value && (
        <div className={`mt-3 flex items-center gap-3 rounded-xl border px-3 py-2 ${isLeader ? 'border-[var(--accent)] bg-[var(--accent-muted)]' : 'border-[var(--border)]'}`}>
          <PlayerAvatar player={value} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-medium">{value.name}</p>
              {isLeader && <TeamLeaderBadge />}
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              {[value.employeeId, value.phone, value.department].filter(Boolean).join(' · ') || 'New player will be created on registration'}
            </p>
          </div>
        </div>
      )}

      {onLeaderSelect && (
        <label
          className={`mt-3 flex items-center gap-3 rounded-xl border px-3 py-2.5 ${
            isLeader
              ? 'border-[var(--accent)] bg-[var(--accent-muted)]'
              : 'border-[var(--border)] bg-[var(--bg-primary)]'
          } ${value ? 'cursor-pointer' : 'cursor-not-allowed'}`}
        >
          <input
            type="radio"
            name={leaderGroup}
            checked={isLeader}
            disabled={!value}
            onChange={onLeaderSelect}
            className="h-4 w-4 shrink-0 accent-[var(--accent)]"
          />
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-[var(--text-primary)]">Set as Team Leader</span>
            <span className="block text-xs text-[var(--text-secondary)]">
              {value ? 'Leader of this team only' : 'Select this player first'}
            </span>
          </span>
        </label>
      )}

      <AddPlayerModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={(player) => {
          onChange(player)
          setModalOpen(false)
        }}
      />
    </div>
  )
}
