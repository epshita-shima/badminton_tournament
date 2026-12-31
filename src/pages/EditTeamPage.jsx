import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { PageHeader } from '../components/common/PageHeader.jsx'
import { Card } from '../components/common/Card.jsx'
import { Button, ButtonLink } from '../components/common/Button.jsx'
import { SearchSelect } from '../components/common/SearchSelect.jsx'
import { FormField, FormSummary } from '../components/common/FormField.jsx'
import { countFieldErrors } from '../utils/formErrors.js'
import { PlayerSlot } from '../components/teams/PlayerSlot.jsx'
import { useGetTeamQuery, useUpdateTeamMutation } from '../features/teams/teamApi.js'
import { leaderIndexForTeam, leaderRequestFields } from '../utils/teamLeader.js'
import { getRequestErrorMessage, showErrorAlert, showSuccessAlert } from '../utils/alerts.js'

const STATUS_OPTIONS = [
  { value: 'registered', label: 'Registered' },
  { value: 'withdrawn', label: 'Withdrawn' },
  { value: 'disqualified', label: 'Disqualified' },
]

function EditTeamForm({ team }) {
  const navigate = useNavigate()
  const [updateTeam, { isLoading: isSaving }] = useUpdateTeamMutation()
  const [name, setName] = useState(team.name)
  const [status, setStatus] = useState(STATUS_OPTIONS.find((item) => item.value === team.registrationStatus) || STATUS_OPTIONS[0])
  const [players, setPlayers] = useState(team.players)
  const [leaderIndex, setLeaderIndex] = useState(() => leaderIndexForTeam(team))
  const [errors, setErrors] = useState({ name: '', players: ['', ''], leader: '' })
  const [summary, setSummary] = useState('')

  function changePlayer(playerIndex, player) {
    setPlayers((current) => current.map((item, index) => (index === playerIndex ? player : item)))
    setLeaderIndex((current) => (!player && current === playerIndex ? null : current))
    setErrors((current) => ({
      ...current,
      players: current.players.map((message, index) => (index === playerIndex ? '' : message)),
      leader: !player ? '' : current.leader,
    }))
    setSummary('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSaving) return

    const nextErrors = { name: '', players: ['', ''], leader: '' }
    if (!name.trim()) nextErrors.name = 'Enter a team name.'
    if (!players[0]) nextErrors.players[0] = 'Select Player 1.'
    if (!players[1]) nextErrors.players[1] = 'Select Player 2.'
    if (leaderIndex !== 0 && leaderIndex !== 1) nextErrors.leader = 'Select a team leader.'

    const errorCount = countFieldErrors({
      name: nextErrors.name,
      player1: nextErrors.players[0],
      player2: nextErrors.players[1],
      leader: nextErrors.leader,
    })
    if (errorCount) {
      setErrors(nextErrors)
      setSummary(errorCount > 1 ? 'Please correct the highlighted fields before saving.' : '')
      return
    }

    try {
      await updateTeam({
        teamId: team.id,
        name: name.trim(),
        registrationStatus: status.value,
        players: players.map((player) => (player.staged ? player : { playerId: player.id })),
        ...leaderRequestFields(players, leaderIndex),
      }).unwrap()
      await showSuccessAlert({
        title: 'Team updated',
        message: `${name.trim()} was updated successfully.`,
      })
      navigate(`/teams/${team.id}`)
    } catch (saveError) {
      await showErrorAlert({
        title: 'Unable to update team',
        message: getRequestErrorMessage(saveError, 'Unable to update team.'),
      })
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Teams"
        title="Edit Team"
        description={`Update ${team.name} without breaking tournament registration rules.`}
        actions={
          <ButtonLink to={`/teams/${team.id}`} variant="light" icon={ArrowLeft}>
            Back to Team Details
          </ButtonLink>
        }
      />
      <Card>
        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <FormField id="edit-team-name" label="Team Name" required error={errors.name}>
            <input
              id="edit-team-name"
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                setErrors((current) => ({ ...current, name: '' }))
                setSummary('')
              }}
              className="ui-input"
              maxLength={120}
              aria-invalid={Boolean(errors.name) || undefined}
              aria-required="true"
            />
          </FormField>
          <FormField id="edit-team-status" label="Status" required>
            <SearchSelect
              inputId="edit-team-status"
              options={STATUS_OPTIONS}
              value={status}
              isClearable={false}
              isDisabled={isSaving}
              onChange={setStatus}
            />
          </FormField>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-3">
            <p className="text-sm font-semibold">
              Team Leader
              <span className="ui-required" aria-hidden="true">
                {' '}
                *
              </span>
            </p>
            <p className="mt-1 text-xs leading-5 text-[var(--text-secondary)]">
              Choose one of the two players. This applies only to this team.
            </p>
          </div>
          <PlayerSlot
            label="Player 1"
            inputId={`${team.id}-player-1`}
            value={players[0]}
            onChange={(player) => changePlayer(0, player)}
            disabledPlayerIds={players[1] && !players[1].staged ? [players[1].id] : []}
            error={errors.players[0]}
            leaderGroup={`${team.id}-leader`}
            isLeader={leaderIndex === 0}
            onLeaderSelect={() => {
              setLeaderIndex(0)
              setErrors((current) => ({ ...current, leader: '' }))
              setSummary('')
            }}
          />
          <PlayerSlot
            label="Player 2"
            inputId={`${team.id}-player-2`}
            value={players[1]}
            onChange={(player) => changePlayer(1, player)}
            disabledPlayerIds={players[0] && !players[0].staged ? [players[0].id] : []}
            error={errors.players[1]}
            leaderGroup={`${team.id}-leader`}
            isLeader={leaderIndex === 1}
            onLeaderSelect={() => {
              setLeaderIndex(1)
              setErrors((current) => ({ ...current, leader: '' }))
              setSummary('')
            }}
          />
          {errors.leader && (
            <p className="ui-field-error" role="alert">
              {errors.leader}
            </p>
          )}
          <FormSummary message={summary} />
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Update Team'}
            </Button>
            <Button type="button" variant="light" onClick={() => navigate(`/teams/${team.id}`)} disabled={isSaving}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}

export function EditTeamPage() {
  const { teamId } = useParams()
  const { data, isLoading, isError } = useGetTeamQuery(teamId)

  if (isLoading) return <p className="ui-loading">Loading team...</p>
  if (isError || !data?.team) return <p className="text-sm text-[var(--error)]">Unable to load this team.</p>

  return <EditTeamForm key={data.team.id} team={data.team} />
}
