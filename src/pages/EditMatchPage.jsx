import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { PageHeader } from '../components/common/PageHeader.jsx'
import { ButtonLink } from '../components/common/Button.jsx'
import { MatchForm } from '../components/matches/MatchForm.jsx'
import { useGetTournamentsQuery } from '../features/tournaments/tournamentApi.js'
import {
  useGetEligibleTeamsQuery,
  useGetMatchQuery,
  useUpdateMatchMutation,
} from '../features/matches/matchApi.js'
import { canEditMatch, isMatchScheduleLocked } from '../utils/matches.js'
import { getRequestErrorMessage, showErrorAlert, showSuccessAlert } from '../utils/alerts.js'

export function EditMatchPage() {
  const { matchId } = useParams()
  const navigate = useNavigate()
  const { data, isLoading, isError } = useGetMatchQuery(matchId)
  const match = data?.match
  const { data: tournamentData } = useGetTournamentsQuery({ page: 1, limit: 50 })
  const { data: teamData } = useGetEligibleTeamsQuery(match?.tournamentId || '', { skip: !match?.tournamentId })
  const [updateMatch, { isLoading: isSaving }] = useUpdateMatchMutation()

  if (isLoading) return <p className="ui-loading">Loading match...</p>
  if (isError || !match) return <p className="text-sm text-[var(--error)]">Unable to load this match.</p>

  const closed = !canEditMatch(match)
  const locked = isMatchScheduleLocked(match)

  async function handleSubmit(form) {
    try {
      const payload = locked
        ? { notes: form.notes }
        : {
            teamA: form.teamA,
            teamB: form.teamB,
            matchDate: form.matchDate,
            startTime: form.startTime,
            notes: form.notes,
          }
      const result = await updateMatch({ matchId: match.id, ...payload }).unwrap()
      await showSuccessAlert({
        title: 'Match updated',
        message: `${result.match.matchCode} was updated successfully.`,
      })
      navigate(`/matches/${match.id}`)
    } catch (error) {
      await showErrorAlert({
        title: 'Unable to update match',
        message: getRequestErrorMessage(error, 'Unable to update match.'),
      })
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Matches"
        title="Edit Match"
        description={`Update ${match.matchCode} teams, schedule, and notes without changing the match number.`}
        actions={
          <ButtonLink to={`/matches/${match.id}`} variant="light" icon={ArrowLeft}>
            Back to Match Details
          </ButtonLink>
        }
      />
      <MatchForm
        tournaments={tournamentData?.items || []}
        teams={teamData?.teams || []}
        matchCode={match.matchCode}
        lockTournament
        lockTeamsAndSchedule={locked}
        lockNotes={closed}
        readOnly={closed}
        initialValues={{
          tournamentId: match.tournamentId,
          teamA: match.teamA?.id || '',
          teamB: match.teamB?.id || '',
          matchDate: match.matchDate || '',
          startTime: match.startTime || '',
          notes: match.notes || '',
        }}
        submitLabel="Update Match"
        isSubmitting={isSaving}
        onSubmit={handleSubmit}
        onCancel={() => navigate(`/matches/${match.id}`)}
      />
    </div>
  )
}
