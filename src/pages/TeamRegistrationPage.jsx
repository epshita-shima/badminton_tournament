import { useMemo, useRef, useState } from 'react'
import { ArrowLeft, Plus } from 'lucide-react'
import { PageHeader } from '../components/common/PageHeader.jsx'
import { Card } from '../components/common/Card.jsx'
import { Button, ButtonLink } from '../components/common/Button.jsx'
import { SearchSelect } from '../components/common/SearchSelect.jsx'
import { FormField, FormSummary } from '../components/common/FormField.jsx'
import { TeamRegistrationCard } from '../components/teams/TeamRegistrationCard.jsx'
import { StatusBadge } from '../components/tournaments/StatusBadge.jsx'
import { useGetTournamentsQuery } from '../features/tournaments/tournamentApi.js'
import { useGetTeamsQuery, useRegisterTeamsMutation } from '../features/teams/teamApi.js'
import { formatDisplayDate } from '../utils/dates.js'
import { getRequestErrorMessage, showConfirmAlert, showErrorAlert, showSuccessAlert } from '../utils/alerts.js'
import {
  createEmptyTeam,
  emptyRegistrationErrors,
  getRegistrationClosedReason,
  isTournamentRegistrationOpen,
  relabelTeams,
  validateTeamRegistration,
} from '../utils/registration.js'
import { leaderRequestFields } from '../utils/teamLeader.js'

function toSlotPayload(player) {
  if (!player) {
    return null
  }

  if (player.staged) {
    return {
      name: player.name,
      employeeId: player.employeeId,
      phone: player.phone,
      department: player.department,
      profileImage: player.profileImage,
    }
  }

  return { playerId: player.id }
}

function initialTeams() {
  return [createEmptyTeam(0), createEmptyTeam(1)]
}

export function TeamRegistrationPage() {
  const [tournamentSearch, setTournamentSearch] = useState('')
  const [tournament, setTournament] = useState(null)
  const [teams, setTeams] = useState(initialTeams)
  const [errors, setErrors] = useState(() => emptyRegistrationErrors(2))
  const [success, setSuccess] = useState(null)
  const [showFieldErrors, setShowFieldErrors] = useState(false)
  const submitLock = useRef(false)
  const { data, isFetching } = useGetTournamentsQuery({ page: 1, limit: 50, search: tournamentSearch })
  const { data: existingTeamsData } = useGetTeamsQuery(
    { page: 1, limit: 50, tournamentId: tournament?.id || '', status: 'registered' },
    { skip: !tournament?.id },
  )
  const [registerTeams, { isLoading }] = useRegisterTeamsMutation()
  const existingTeams = useMemo(() => existingTeamsData?.items || [], [existingTeamsData])

  const tournamentOptions = useMemo(
    () =>
      (data?.items || []).map((item) => ({
        value: item.id,
        label: `${item.name} · ${item.status}`,
        tournament: item,
        registrationOpen: isTournamentRegistrationOpen(item),
      })),
    [data],
  )

  const selectedTournament = tournament
    ? {
        value: tournament.id,
        label: `${tournament.name} · ${tournament.status}`,
        tournament,
        registrationOpen: isTournamentRegistrationOpen(tournament),
      }
    : null

  const selectedIds = teams
    .flatMap((team) => team.players)
    .filter((player) => player && !player.staged)
    .map((player) => player.id)

  const liveValidation = useMemo(
    () => validateTeamRegistration({ tournament, teams, existingTeams }),
    [tournament, teams, existingTeams],
  )

  function updateTeam(teamId, updater) {
    setTeams((current) => current.map((team) => (team.id === teamId ? updater(team) : team)))
    setSuccess(null)
  }

  function addTeam() {
    setTeams((current) => relabelTeams([...current, createEmptyTeam(current.length)]))
    setErrors((current) => ({
      ...current,
      form: '',
      teams: [...current.teams, { name: '', players: ['', ''], leader: '' }],
    }))
    setSuccess(null)
  }

  function removeTeam(teamId) {
    setTeams((current) => {
      if (current.length <= 1) {
        return current
      }
      const next = relabelTeams(current.filter((team) => team.id !== teamId))
      setErrors(emptyRegistrationErrors(next.length))
      return next
    })
    setSuccess(null)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (isLoading || submitLock.current) {
      return
    }

    const validation = validateTeamRegistration({ tournament, teams, existingTeams })
    setShowFieldErrors(true)
    setErrors(validation.errors)
    setSuccess(null)

    if (!validation.valid) {
      await showErrorAlert({
        title: 'Registration incomplete',
        message: validation.message || 'Please complete the required team registration fields.',
      })
      return
    }

    const confirmation = await showConfirmAlert({
      title: 'Register these teams?',
      message: `Register ${teams.length} teams for ${tournament.name}?`,
    })

    if (!confirmation.isConfirmed) {
      return
    }

    submitLock.current = true

    try {
      const result = await registerTeams({
        tournamentId: tournament.id,
        teams: teams.map((team) => ({
          name: team.name.trim(),
          players: team.players.map(toSlotPayload),
          ...leaderRequestFields(team.players, team.leaderIndex),
        })),
      }).unwrap()

      setSuccess(result)
      setTeams(initialTeams())
      setErrors(emptyRegistrationErrors(2))
      setShowFieldErrors(false)
      await showSuccessAlert({
        title: 'Teams Registered Successfully!',
        message: `All teams have been registered successfully for ${tournament.name}.`,
      })
    } catch (submitError) {
      const message = getRequestErrorMessage(submitError)
      setErrors((current) => ({
        ...current,
        form: message,
      }))
      await showErrorAlert({
        title: 'Unable to register teams',
        message,
      })
    } finally {
      submitLock.current = false
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Teams"
        title="Team Registration"
        description="Register as many teams as needed in one submission. Select existing players or add new players without leaving this page."
        actions={
          <ButtonLink to="/teams" variant="light" icon={ArrowLeft}>
            Back to Teams
          </ButtonLink>
        }
      />

      <form className="space-y-6" onSubmit={handleSubmit} noValidate>
        <Card>
          <h2 className="text-lg font-semibold tracking-tight">Tournament</h2>
          <FormField
            id="tournament-select"
            label="Tournament"
            required
            error={errors.tournament || (showFieldErrors ? liveValidation.errors.tournament : '')}
            className="mt-4"
          >
            <SearchSelect
              inputId="tournament-select"
              options={tournamentOptions}
              value={selectedTournament}
              isLoading={isFetching}
              placeholder="Search tournaments"
              invalid={Boolean(errors.tournament || (showFieldErrors && liveValidation.errors.tournament))}
              filterOption={() => true}
              onChange={(option) => {
                setTournament(option?.tournament || null)
                setErrors((current) => ({ ...current, tournament: '', form: '' }))
                setSuccess(null)
              }}
              onInputChange={(value, meta) => {
                if (meta.action === 'input-change') {
                  setTournamentSearch(value)
                }
              }}
              formatOptionLabel={(option) => (
                <div className="flex items-center justify-between gap-3">
                  <span>{option.tournament.name}</span>
                  <span className="text-xs uppercase tracking-[0.08em] text-[var(--text-secondary)]">
                    {option.tournament.status}
                    {option.registrationOpen ? '' : ' · closed'}
                  </span>
                </div>
              )}
            />
          </FormField>
          {tournament && (
            <div className="mt-4 grid gap-3 rounded-xl border border-[var(--border)] p-4 md:grid-cols-2">
              <div>
                <p className="text-sm font-semibold">{tournament.name}</p>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">{tournament.venue}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={tournament.status} />
                <span className="text-sm text-[var(--text-secondary)]">
                  Registration {formatDisplayDate(tournament.registrationStartDate)} – {formatDisplayDate(tournament.registrationEndDate)}
                </span>
              </div>
              {!isTournamentRegistrationOpen(tournament) && (
                <p className="md:col-span-2 text-sm text-[var(--error)]">{getRegistrationClosedReason(tournament)}</p>
              )}
            </div>
          )}
        </Card>

        <div className="grid gap-4 lg:grid-cols-2">
          {teams.map((team, index) => (
            <TeamRegistrationCard
              key={team.id}
              team={team}
              index={index}
              canRemove={index >= 2 && teams.length > 1}
              selectedIds={selectedIds}
              errors={showFieldErrors ? errors.teams[index] || liveValidation.errors.teams[index] : errors.teams[index]}
              onNameChange={(name) => {
                updateTeam(team.id, (current) => ({ ...current, name }))
                setErrors((current) => ({
                  ...current,
                  form: '',
                  teams: current.teams.map((teamError, teamIndex) =>
                    teamIndex === index ? { ...teamError, name: '' } : teamError,
                  ),
                }))
              }}
              onPlayerChange={(playerIndex, player) => {
                updateTeam(team.id, (current) => ({
                  ...current,
                  players: current.players.map((item, currentIndex) => (currentIndex === playerIndex ? player : item)),
                  leaderIndex: !player && current.leaderIndex === playerIndex ? null : current.leaderIndex,
                }))
                setErrors((current) => ({
                  ...current,
                  form: '',
                  teams: current.teams.map((teamError, teamIndex) =>
                    teamIndex === index
                      ? {
                          ...teamError,
                          players: teamError.players.map((message, currentIndex) =>
                            currentIndex === playerIndex ? '' : message,
                          ),
                        }
                      : teamError,
                  ),
                }))
              }}
              onLeaderChange={(leaderIndex) => {
                updateTeam(team.id, (current) => ({ ...current, leaderIndex }))
                setErrors((current) => ({
                  ...current,
                  form: '',
                  teams: current.teams.map((teamError, teamIndex) =>
                    teamIndex === index ? { ...teamError, leader: '' } : teamError,
                  ),
                }))
              }}
              onRemove={() => removeTeam(team.id)}
            />
          ))}
        </div>

        <p className="text-sm text-[var(--text-secondary)]">{teams.length} teams in this submission</p>

        <FormSummary message={errors.form || (showFieldErrors && teams.length < 2 ? liveValidation.errors.form : '')} />
        {success && (
          <Card>
            <p className="text-sm font-semibold text-[var(--success)]">
              {success.teams?.length || 0} teams were registered successfully.
            </p>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {(success.teams || []).map((team) => (
                <div key={team.id} className="rounded-xl border border-[var(--border)] p-4">
                  <p className="font-semibold">{team.name}</p>
                  <p className="mt-2 text-sm text-[var(--text-secondary)]">
                    {team.players.map((player) => player.name).join(' · ')}
                  </p>
                  {team.leaderPlayerId && (
                    <p className="mt-2 text-sm text-[var(--text-secondary)]">
                      Leader: {team.players.find((player) => player.id === team.leaderPlayerId)?.name || 'Assigned'}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </Card>
        )}

        <div className="flex flex-row items-center justify-between gap-2 sm:gap-3">
          <Button type="button" variant="secondary" size="lg" icon={Plus} onClick={addTeam} className="min-w-0 shrink">
            Add Another Team
          </Button>
          <Button
            type="submit"
            size="lg"
            disabled={isLoading}
            className="min-w-0 shrink"
          >
            {isLoading ? 'Registering teams...' : 'Register Teams'}
          </Button>
        </div>
      </form>
    </div>
  )
}
