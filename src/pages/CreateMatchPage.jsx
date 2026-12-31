import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { PageHeader } from '../components/common/PageHeader.jsx'
import { ButtonLink } from '../components/common/Button.jsx'
import { MatchForm } from '../components/matches/MatchForm.jsx'
import { useGetTournamentsQuery } from '../features/tournaments/tournamentApi.js'
import {
  useCreateMatchMutation,
  useGetEligibleTeamsQuery,
  useGetNextMatchNumberQuery,
} from '../features/matches/matchApi.js'
import { getRequestErrorMessage, showConfirmAlert, showErrorAlert, showSuccessAlert } from '../utils/alerts.js'

export function CreateMatchPage() {
  const navigate = useNavigate()
  const [tournamentId, setTournamentId] = useState('')
  const { data: tournamentData } = useGetTournamentsQuery({ page: 1, limit: 50 })
  const { data: teamData } = useGetEligibleTeamsQuery(tournamentId, { skip: !tournamentId })
  const { data: numberData } = useGetNextMatchNumberQuery(tournamentId, { skip: !tournamentId })
  const [createMatch, { isLoading }] = useCreateMatchMutation()

  async function handleSubmit(form) {
    const confirmation = await showConfirmAlert({
      title: 'Create this match?',
      message: `Create ${numberData?.matchCode || 'the next match'} for the selected teams?`,
      confirmButtonText: 'Create Match',
    })
    if (!confirmation.isConfirmed) return

    try {
      const result = await createMatch(form).unwrap()
      await showSuccessAlert({
        title: 'Match created',
        message: `${result.match.matchCode} was scheduled successfully.`,
      })
      navigate(`/matches/${result.match.id}`)
    } catch (error) {
      await showErrorAlert({
        title: 'Unable to create match',
        message: getRequestErrorMessage(error, 'Unable to create match.'),
      })
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Matches"
        title="Create Match"
        description="Schedule a match between two registered teams from the same tournament."
        actions={
          <ButtonLink to="/matches" variant="light" icon={ArrowLeft}>
            Back to Matches
          </ButtonLink>
        }
      />
      <MatchForm
        tournaments={tournamentData?.items || []}
        teams={teamData?.teams || []}
        matchCode={numberData?.matchCode || ''}
        submitLabel="Create Match"
        isSubmitting={isLoading}
        onTournamentChange={setTournamentId}
        onSubmit={handleSubmit}
        onCancel={() => navigate('/matches')}
      />
    </div>
  )
}
