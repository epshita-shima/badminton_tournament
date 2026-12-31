import { useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { Button } from '../common/Button.jsx'
import { Card } from '../common/Card.jsx'
import { SearchSelect } from '../common/SearchSelect.jsx'
import { FormField, FormSummary } from '../common/FormField.jsx'
import { countFieldErrors } from '../../utils/formErrors.js'
import { useGetTournamentsQuery } from '../../features/tournaments/tournamentApi.js'
import { useGetCourtsQuery } from '../../features/courts/courtApi.js'
import {
  useAssignMatchMutation,
  useGetMatchesQuery,
  useGetScorekeepersQuery,
  useUpdateMatchAssignmentMutation,
} from '../../features/matches/matchApi.js'
import { formatDisplayDate, formatDisplayTime } from '../../utils/dates.js'
import { matchOptionLabel } from '../../utils/matches.js'
import { getRequestErrorMessage, showConfirmAlert, showErrorAlert, showSuccessAlert } from '../../utils/alerts.js'

export function AssignMatchModal({ open, match, onClose }) {
  if (!open) {
    return null
  }

  return <AssignMatchModalInner match={match} onClose={onClose} />
}

function AssignMatchModalInner({ match, onClose }) {
  const [tournament, setTournament] = useState(match ? { value: match.tournamentId, label: match.tournamentName } : null)
  const [selectedMatch, setSelectedMatch] = useState(match ? { value: match.id, label: matchOptionLabel(match), match } : null)
  const [court, setCourt] = useState(
    match?.court ? { value: match.court.id, label: `${match.court.name} · ${match.court.code}`, court: match.court } : null,
  )
  const [scorekeeper, setScorekeeper] = useState(
    match?.assignedScorekeeper
      ? {
          value: match.assignedScorekeeper.id,
          label: match.assignedScorekeeper.name,
          scorekeeper: match.assignedScorekeeper,
        }
      : null,
  )
  const [errors, setErrors] = useState({ tournament: '', match: '', court: '' })
  const [summary, setSummary] = useState('')

  const { data: tournamentData } = useGetTournamentsQuery({ page: 1, limit: 50 })
  const { data: matchData } = useGetMatchesQuery(
    { page: 1, limit: 50, tournamentId: tournament?.value || '', assignable: true },
    { skip: !tournament?.value },
  )
  const { data: courtData } = useGetCourtsQuery({ page: 1, limit: 50, status: 'active' })
  const { data: scorekeeperData } = useGetScorekeepersQuery()
  const [assignMatch, { isLoading: isAssigning }] = useAssignMatchMutation()
  const [updateMatchAssignment, { isLoading: isUpdating }] = useUpdateMatchAssignmentMutation()
  const isSubmitting = isAssigning || isUpdating

  const tournamentOptions = useMemo(
    () => (tournamentData?.items || []).map((item) => ({ value: item.id, label: item.name })),
    [tournamentData],
  )
  const matchOptions = useMemo(
    () => (matchData?.items || []).map((item) => ({ value: item.id, label: matchOptionLabel(item), match: item })),
    [matchData],
  )
  const courtOptions = useMemo(
    () => (courtData?.items || []).map((item) => ({ value: item.id, label: `${item.name} · ${item.code}`, court: item })),
    [courtData],
  )
  const scorekeeperOptions = useMemo(
    () =>
      (scorekeeperData?.scorekeepers || []).map((item) => ({
        value: item.id,
        label: `${item.name} · ${item.email}`,
        scorekeeper: item,
      })),
    [scorekeeperData],
  )

  const currentMatch = selectedMatch?.match || match
  const isChange = Boolean(currentMatch?.courtId)

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSubmitting) return

    const nextErrors = { tournament: '', match: '', court: '' }
    if (!tournament?.value) nextErrors.tournament = 'Select a tournament.'
    if (!currentMatch?.id) nextErrors.match = 'Select a match.'
    if (!court?.value) nextErrors.court = 'Select an active court.'
    const errorCount = countFieldErrors(nextErrors)
    if (errorCount) {
      setErrors(nextErrors)
      setSummary(errorCount > 1 ? 'Please correct the highlighted fields before assigning the match.' : '')
      return
    }

    const confirmation = await showConfirmAlert({
      title: isChange ? 'Change this assignment?' : 'Assign this match?',
      message: `${currentMatch.matchCode} will be assigned to ${court.court?.name || court.label}.`,
      confirmButtonText: isChange ? 'Change Assignment' : 'Assign Match',
    })
    if (!confirmation.isConfirmed) return

    const payload = {
      matchId: currentMatch.id,
      courtId: court.value,
      assignedScorekeeperId: scorekeeper?.value || null,
    }

    try {
      if (isChange) {
        await updateMatchAssignment(payload).unwrap()
      } else {
        await assignMatch(payload).unwrap()
      }
      await showSuccessAlert({
        title: isChange ? 'Assignment updated' : 'Match assigned',
        message: `${currentMatch.matchCode} is assigned to ${court.court?.name || court.label}.`,
      })
      onClose()
    } catch (requestError) {
      await showErrorAlert({
        title: 'Unable to assign match',
        message: getRequestErrorMessage(requestError, 'Unable to assign match.'),
      })
    }
  }

  return createPortal(
    <div className="ui-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="assign-match-title">
      <Card className="ui-modal-card max-w-xl">
        <h2 id="assign-match-title" className="ui-modal-title">
          {isChange ? 'Change Assignment' : 'Assign Match'}
        </h2>
        <p className="ui-modal-copy">Assign an active court before the match starts. A scorekeeper is optional.</p>
        <form className="mt-5 grid gap-4" onSubmit={handleSubmit} noValidate>
          <FormField id="assign-tournament" label="Tournament" required error={errors.tournament}>
            <SearchSelect
              inputId="assign-tournament"
              options={tournamentOptions}
              value={tournament}
              isDisabled={Boolean(match) || isSubmitting}
              invalid={Boolean(errors.tournament)}
              placeholder="Search tournaments"
              onChange={(option) => {
                setTournament(option)
                setSelectedMatch(null)
                setErrors({ tournament: '', match: '', court: '' })
                setSummary('')
              }}
            />
          </FormField>
          <FormField id="assign-match" label="Match" required error={errors.match}>
            <SearchSelect
              inputId="assign-match"
              options={matchOptions}
              value={selectedMatch}
              isDisabled={!tournament?.value || Boolean(match) || isSubmitting}
              invalid={Boolean(errors.match)}
              placeholder="Search eligible matches"
              onChange={(option) => {
                setSelectedMatch(option)
                setCourt(option?.match?.court ? { value: option.match.court.id, label: `${option.match.court.name} · ${option.match.court.code}`, court: option.match.court } : null)
                setScorekeeper(
                  option?.match?.assignedScorekeeper
                    ? {
                        value: option.match.assignedScorekeeper.id,
                        label: option.match.assignedScorekeeper.name,
                        scorekeeper: option.match.assignedScorekeeper,
                      }
                    : null,
                )
                setErrors((current) => ({ ...current, match: '' }))
                setSummary('')
              }}
            />
          </FormField>
          {currentMatch && (
            <div className="rounded-xl border border-[var(--border)] px-3 py-3 text-sm text-[var(--text-secondary)]">
              <p className="font-medium text-[var(--text-primary)]">
                {currentMatch.teamA?.name || 'Team A'} vs {currentMatch.teamB?.name || 'Team B'}
              </p>
              <p className="mt-1">
                {currentMatch.matchCode} · {currentMatch.tournamentName} · {formatDisplayDate(currentMatch.matchDate)} · {formatDisplayTime(currentMatch.startTime)}
              </p>
            </div>
          )}
          <FormField id="assign-court" label="Court" required error={errors.court}>
            <SearchSelect
              inputId="assign-court"
              options={courtOptions}
              value={court}
              invalid={Boolean(errors.court)}
              isDisabled={isSubmitting}
              placeholder="Search active courts"
              onChange={(option) => {
                setCourt(option)
                setErrors((current) => ({ ...current, court: '' }))
                setSummary('')
              }}
            />
          </FormField>
          <FormField id="assign-scorekeeper" label="Assigned Scorekeeper" optional>
            <SearchSelect
              inputId="assign-scorekeeper"
              options={scorekeeperOptions}
              value={scorekeeper}
              isDisabled={isSubmitting}
              placeholder="Search scorekeepers"
              onChange={(option) => {
                setScorekeeper(option)
              }}
            />
          </FormField>
          <FormSummary message={summary} />
          <div className="ui-modal-actions">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : isChange ? 'Change Assignment' : 'Assign Match'}
            </Button>
            <Button type="button" variant="light" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>,
    document.body,
  )
}
