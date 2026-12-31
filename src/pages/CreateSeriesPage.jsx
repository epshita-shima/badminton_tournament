import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { PageHeader } from '../components/common/PageHeader.jsx'
import { Card } from '../components/common/Card.jsx'
import { Button, ButtonLink } from '../components/common/Button.jsx'
import { DateField } from '../components/common/DateField.jsx'
import { TimeField } from '../components/common/TimeField.jsx'
import { SearchSelect } from '../components/common/SearchSelect.jsx'
import { FormField, FormSummary } from '../components/common/FormField.jsx'
import { countFieldErrors } from '../utils/formErrors.js'
import { TeamSelectOption } from '../components/matches/TeamSelectOption.jsx'
import { useGetTournamentsQuery } from '../features/tournaments/tournamentApi.js'
import { useGetEligibleTeamsQuery, useGetScorekeepersQuery } from '../features/matches/matchApi.js'
import { useGetCourtsQuery } from '../features/courts/courtApi.js'
import { useCreateSeriesMutation } from '../features/series/seriesApi.js'
import { teamOptionLabel } from '../utils/matches.js'
import { isValidTimeValue } from '../utils/dates.js'
import { getRequestErrorMessage, showConfirmAlert, showErrorAlert, showSuccessAlert } from '../utils/alerts.js'

function emptyErrors() {
  return {
    tournamentId: '',
    courtId: '',
    teamA: '',
    teamB: '',
    matchDate: '',
    startTime: '',
  }
}

export function CreateSeriesPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    tournamentId: '',
    courtId: '',
    teamA: '',
    teamB: '',
    matchDate: '',
    startTime: '',
    assignedScorekeeperId: '',
  })
  const [errors, setErrors] = useState(emptyErrors)
  const [summary, setSummary] = useState('')
  const { data: tournamentData } = useGetTournamentsQuery({ page: 1, limit: 50 })
  const { data: teamData } = useGetEligibleTeamsQuery(form.tournamentId, { skip: !form.tournamentId })
  const { data: courtData } = useGetCourtsQuery({ page: 1, limit: 50, status: 'active' })
  const { data: scorekeeperData } = useGetScorekeepersQuery()
  const [createSeries, { isLoading }] = useCreateSeriesMutation()

  const tournamentOptions = useMemo(
    () => (tournamentData?.items || []).map((item) => ({ value: item.id, label: item.name })),
    [tournamentData],
  )
  const teamOptions = useMemo(
    () => (teamData?.teams || []).map((team) => ({ value: team.id, label: teamOptionLabel(team), team })),
    [teamData],
  )
  const courtOptions = useMemo(
    () => (courtData?.items || []).map((court) => ({ value: court.id, label: `${court.name} · ${court.code}` })),
    [courtData],
  )
  const scorekeeperOptions = useMemo(
    () => (scorekeeperData?.items || scorekeeperData?.scorekeepers || []).map((user) => ({ value: user.id, label: user.name })),
    [scorekeeperData],
  )

  function updateField(name, value) {
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
    setSummary('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (isLoading) return

    const nextErrors = emptyErrors()
    if (!form.tournamentId) nextErrors.tournamentId = 'Select a tournament.'
    if (!form.courtId) nextErrors.courtId = 'Select a court.'
    if (!form.teamA) nextErrors.teamA = 'Select Team A.'
    if (!form.teamB) nextErrors.teamB = 'Select Team B.'
    if (form.teamA && form.teamB && form.teamA === form.teamB) {
      nextErrors.teamB = 'Team A and Team B must be different.'
    }
    if (!form.matchDate) nextErrors.matchDate = 'Select a series date.'
    if (!form.startTime) nextErrors.startTime = 'Select a start time.'
    else if (!isValidTimeValue(form.startTime)) nextErrors.startTime = 'Enter a valid start time.'

    const errorCount = countFieldErrors(nextErrors)
    if (errorCount) {
      setErrors(nextErrors)
      setSummary(errorCount > 1 ? 'Please correct the highlighted fields before creating the series.' : '')
      return
    }

    const confirmation = await showConfirmAlert({
      title: 'Create this series?',
      message: 'The system will prepare Match 01, Match 02 and Match 03 for the selected teams and court.',
      confirmButtonText: 'Create Series',
    })
    if (!confirmation.isConfirmed) return

    try {
      const result = await createSeries({
        ...form,
        assignedScorekeeperId: form.assignedScorekeeperId || undefined,
      }).unwrap()
      await showSuccessAlert({
        title: 'Series created',
        message: `${result.series.seriesCode} is ready with three matches.`,
      })
      navigate(`/series/${result.series.id}`)
    } catch (submitError) {
      await showErrorAlert({
        title: 'Unable to create series',
        message: getRequestErrorMessage(submitError, 'Unable to create series.'),
      })
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Series"
        title="Create Series"
        description="Create one series for two teams. The system prepares three Best-of-3 matches on the selected court."
        actions={
          <ButtonLink to="/series" variant="light" icon={ArrowLeft}>
            Back to Series
          </ButtonLink>
        }
      />
      <Card>
        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <FormField id="series-tournament" label="Tournament" required error={errors.tournamentId}>
            <SearchSelect
              inputId="series-tournament"
              options={tournamentOptions}
              value={tournamentOptions.find((option) => option.value === form.tournamentId) || null}
              placeholder="Search tournaments"
              invalid={Boolean(errors.tournamentId)}
              isDisabled={isLoading}
              onChange={(option) => {
                setForm((current) => ({ ...current, tournamentId: option?.value || '', teamA: '', teamB: '' }))
                setErrors(emptyErrors())
                setSummary('')
              }}
            />
          </FormField>
          <FormField id="series-court" label="Court" required error={errors.courtId}>
            <SearchSelect
              inputId="series-court"
              options={courtOptions}
              value={courtOptions.find((option) => option.value === form.courtId) || null}
              placeholder="Search active courts"
              invalid={Boolean(errors.courtId)}
              isDisabled={isLoading}
              onChange={(option) => updateField('courtId', option?.value || '')}
            />
          </FormField>
          <div className="grid gap-4 md:grid-cols-2">
            <FormField id="series-team-a" label="Team A" required error={errors.teamA}>
              <SearchSelect
                inputId="series-team-a"
                options={teamOptions.filter((option) => option.value !== form.teamB)}
                value={teamOptions.find((option) => option.value === form.teamA) || null}
                isDisabled={!form.tournamentId || isLoading}
                placeholder="Search registered teams"
                invalid={Boolean(errors.teamA)}
                formatOptionLabel={(option) => <TeamSelectOption team={option.team} />}
                onChange={(option) => updateField('teamA', option?.value || '')}
              />
            </FormField>
            <FormField id="series-team-b" label="Team B" required error={errors.teamB}>
              <SearchSelect
                inputId="series-team-b"
                options={teamOptions.filter((option) => option.value !== form.teamA)}
                value={teamOptions.find((option) => option.value === form.teamB) || null}
                isDisabled={!form.tournamentId || isLoading}
                placeholder="Search registered teams"
                invalid={Boolean(errors.teamB)}
                formatOptionLabel={(option) => <TeamSelectOption team={option.team} />}
                onChange={(option) => updateField('teamB', option?.value || '')}
              />
            </FormField>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <FormField id="series-date" label="Series Date" required error={errors.matchDate}>
              <DateField
                id="series-date"
                value={form.matchDate}
                invalid={Boolean(errors.matchDate)}
                disabled={isLoading}
                onChange={(value) => updateField('matchDate', value)}
              />
            </FormField>
            <FormField id="series-start-time" label="Start Time" required error={errors.startTime}>
              <TimeField
                id="series-start-time"
                value={form.startTime}
                invalid={Boolean(errors.startTime)}
                disabled={isLoading}
                onChange={(value) => updateField('startTime', value)}
              />
            </FormField>
          </div>
          <FormField
            id="series-scorekeeper"
            label="Scorekeeper"
            optional
            hint="Leave blank to assign a scorekeeper later."
          >
            <SearchSelect
              inputId="series-scorekeeper"
              options={scorekeeperOptions}
              value={scorekeeperOptions.find((option) => option.value === form.assignedScorekeeperId) || null}
              placeholder="Search scorekeepers"
              isClearable
              isDisabled={isLoading}
              onChange={(option) => updateField('assignedScorekeeperId', option?.value || '')}
            />
          </FormField>
          <FormSummary message={summary} />
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Creating...' : 'Create Series'}
            </Button>
            <Button type="button" variant="light" onClick={() => navigate('/series')} disabled={isLoading}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
