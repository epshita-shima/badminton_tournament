import { useMemo, useState } from 'react'
import { Card } from '../common/Card.jsx'
import { Button } from '../common/Button.jsx'
import { DateField } from '../common/DateField.jsx'
import { TimeField } from '../common/TimeField.jsx'
import { SearchSelect } from '../common/SearchSelect.jsx'
import { FormField, FormSummary } from '../common/FormField.jsx'
import { countFieldErrors } from '../../utils/formErrors.js'
import { TeamSelectOption } from './TeamSelectOption.jsx'
import { teamOptionLabel } from '../../utils/matches.js'
import { isValidTimeValue } from '../../utils/dates.js'

const emptyForm = {
  tournamentId: '',
  teamA: '',
  teamB: '',
  matchDate: '',
  startTime: '',
  notes: '',
}

function emptyErrors() {
  return {
    tournamentId: '',
    teamA: '',
    teamB: '',
    matchDate: '',
    startTime: '',
  }
}

export function MatchForm({
  tournaments = [],
  teams = [],
  matchCode = '',
  initialValues,
  lockTournament = false,
  lockTeamsAndSchedule = false,
  lockNotes = false,
  readOnly = false,
  submitLabel,
  isSubmitting = false,
  onTournamentChange,
  onSubmit,
  onCancel,
}) {
  const [form, setForm] = useState({ ...emptyForm, ...initialValues })
  const [errors, setErrors] = useState(emptyErrors)
  const [summary, setSummary] = useState('')

  const tournamentOptions = useMemo(
    () => tournaments.map((item) => ({ value: item.id, label: item.name, tournament: item })),
    [tournaments],
  )

  const teamOptions = useMemo(
    () =>
      teams.map((team) => ({
        value: team.id,
        label: teamOptionLabel(team),
        team,
      })),
    [teams],
  )

  const selectedTournament = tournamentOptions.find((option) => option.value === form.tournamentId) || null
  const selectedTeamA = teamOptions.find((option) => option.value === form.teamA) || null
  const selectedTeamB = teamOptions.find((option) => option.value === form.teamB) || null

  function updateField(name, value) {
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
    setSummary('')
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (isSubmitting || readOnly) return

    const nextErrors = emptyErrors()
    if (!form.tournamentId) nextErrors.tournamentId = 'Select a tournament.'
    if (!form.teamA) nextErrors.teamA = 'Select Team A.'
    if (!form.teamB) nextErrors.teamB = 'Select Team B.'
    if (form.teamA && form.teamB && form.teamA === form.teamB) {
      nextErrors.teamB = 'Team A and Team B must be different.'
    }
    if (!form.matchDate) nextErrors.matchDate = 'Select a match date.'
    if (!form.startTime) nextErrors.startTime = 'Select a start time.'
    else if (!isValidTimeValue(form.startTime)) nextErrors.startTime = 'Enter a valid start time.'

    const errorCount = countFieldErrors(nextErrors)
    if (errorCount) {
      setErrors(nextErrors)
      setSummary(errorCount > 1 ? 'Please correct the highlighted fields before saving.' : '')
      return
    }

    setErrors(emptyErrors())
    setSummary('')
    onSubmit({
      tournamentId: form.tournamentId,
      teamA: form.teamA,
      teamB: form.teamB,
      matchDate: form.matchDate,
      startTime: form.startTime,
      notes: form.notes.trim(),
    })
  }

  return (
    <Card>
      <form className="space-y-4" onSubmit={handleSubmit} noValidate>
        <FormField id="match-tournament" label="Tournament" required error={errors.tournamentId}>
          <SearchSelect
            inputId="match-tournament"
            options={tournamentOptions}
            value={selectedTournament}
            isClearable={!lockTournament}
            isDisabled={lockTournament || isSubmitting}
            invalid={Boolean(errors.tournamentId)}
            placeholder="Search tournaments"
            onChange={(option) => {
              const tournamentId = option?.value || ''
              setForm((current) => ({ ...current, tournamentId, teamA: '', teamB: '' }))
              setErrors(emptyErrors())
              setSummary('')
              onTournamentChange?.(tournamentId)
            }}
          />
        </FormField>

        <FormField id="match-number" label="Match Number" hint="Assigned automatically after a tournament is selected.">
          <input id="match-number" value={matchCode || 'Select a tournament'} className="ui-input" readOnly />
        </FormField>

        <div className="grid gap-4 md:grid-cols-2">
          <FormField id="match-team-a" label="Team A" required error={errors.teamA}>
            <SearchSelect
              inputId="match-team-a"
              options={teamOptions.filter((option) => option.value !== form.teamB)}
              value={selectedTeamA}
              isDisabled={!form.tournamentId || lockTeamsAndSchedule || isSubmitting}
              invalid={Boolean(errors.teamA)}
              placeholder="Search registered teams"
              formatOptionLabel={(option) => <TeamSelectOption team={option.team} />}
              onChange={(option) => updateField('teamA', option?.value || '')}
            />
          </FormField>
          <FormField id="match-team-b" label="Team B" required error={errors.teamB}>
            <SearchSelect
              inputId="match-team-b"
              options={teamOptions.filter((option) => option.value !== form.teamA)}
              value={selectedTeamB}
              isDisabled={!form.tournamentId || lockTeamsAndSchedule || isSubmitting}
              invalid={Boolean(errors.teamB)}
              placeholder="Search registered teams"
              formatOptionLabel={(option) => <TeamSelectOption team={option.team} />}
              onChange={(option) => updateField('teamB', option?.value || '')}
            />
          </FormField>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <FormField id="match-date" label="Match Date" required error={errors.matchDate}>
            <DateField
              id="match-date"
              value={form.matchDate}
              disabled={lockTeamsAndSchedule || isSubmitting}
              invalid={Boolean(errors.matchDate)}
              onChange={(value) => updateField('matchDate', value)}
            />
          </FormField>
          <FormField id="match-start-time" label="Start Time" required error={errors.startTime}>
            <TimeField
              id="match-start-time"
              value={form.startTime}
              disabled={lockTeamsAndSchedule || isSubmitting}
              invalid={Boolean(errors.startTime)}
              onChange={(value) => updateField('startTime', value)}
            />
          </FormField>
        </div>

        <FormField id="match-notes" label="Match Notes" optional>
          <textarea
            id="match-notes"
            value={form.notes}
            onChange={(event) => updateField('notes', event.target.value)}
            className="ui-textarea"
            rows={4}
            maxLength={500}
            disabled={lockNotes || readOnly || isSubmitting}
            placeholder="Optional instructions for this match"
          />
        </FormField>

        {lockTeamsAndSchedule && (
          <p className="text-sm text-[var(--text-secondary)]">
            Team assignments and schedule are locked because scoring has started or the match is closed.
          </p>
        )}
        <FormSummary message={summary} />

        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={isSubmitting || readOnly}>
            {isSubmitting ? 'Saving...' : submitLabel}
          </Button>
          <Button type="button" variant="light" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  )
}
