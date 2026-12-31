import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { PageHeader } from '../components/common/PageHeader.jsx'
import { ButtonLink } from '../components/common/Button.jsx'
import { TournamentForm } from '../components/tournaments/TournamentForm.jsx'
import { useGetUsersQuery } from '../features/auth/authApi.js'
import { useCreateTournamentMutation } from '../features/tournaments/tournamentApi.js'
import { buildTournamentFormData } from '../utils/tournamentFormData.js'
import { getRequestErrorMessage, showErrorAlert, showSuccessAlert } from '../utils/alerts.js'

export function CreateTournamentPage() {
  const navigate = useNavigate()
  const [createTournament, { isLoading }] = useCreateTournamentMutation()
  const { data } = useGetUsersQuery({ page: 1, limit: 50, role: 'tournament_admin' })
  const admins = (data?.items || []).filter((user) => user.isActive)

  async function handleSubmit(form) {
    try {
      const result = await createTournament(buildTournamentFormData(form)).unwrap()
      await showSuccessAlert({
        title: 'Tournament created',
        message: `${result.tournament.name} is ready for registration.`,
      })
      navigate(`/tournaments/${result.tournament.id}`)
    } catch (createError) {
      await showErrorAlert({
        title: 'Unable to create tournament',
        message: getRequestErrorMessage(createError, 'Unable to create tournament.'),
      })
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Tournaments"
        title="Create Tournament"
        description="Set the schedule, registration window, scoring rules, and assigned administrators."
        actions={
          <ButtonLink to="/tournaments" variant="light" icon={ArrowLeft}>
            Back to Tournaments
          </ButtonLink>
        }
      />
      <TournamentForm
        admins={admins}
        submitLabel="Create Tournament"
        isSubmitting={isLoading}
        onSubmit={handleSubmit}
        onCancel={() => navigate('/tournaments')}
      />
    </div>
  )
}
