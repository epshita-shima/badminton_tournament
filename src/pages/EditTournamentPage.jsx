import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { PageHeader } from '../components/common/PageHeader.jsx'
import { ButtonLink } from '../components/common/Button.jsx'
import { TournamentForm } from '../components/tournaments/TournamentForm.jsx'
import { useGetUsersQuery } from '../features/auth/authApi.js'
import {
  useGetTournamentQuery,
  useUpdateTournamentAdminsMutation,
  useUpdateTournamentMutation,
  useUpdateTournamentScoringConfigMutation,
} from '../features/tournaments/tournamentApi.js'
import { isReadOnlyTournament, tournamentToForm } from '../utils/tournaments.js'
import { buildTournamentFormData } from '../utils/tournamentFormData.js'
import { getRequestErrorMessage, showErrorAlert, showSuccessAlert } from '../utils/alerts.js'

export function EditTournamentPage() {
  const { tournamentId } = useParams()
  const navigate = useNavigate()
  const { data, isLoading, isError } = useGetTournamentQuery(tournamentId)
  const { data: usersData } = useGetUsersQuery({ page: 1, limit: 50, role: 'tournament_admin' })
  const [updateTournament, { isLoading: isSaving }] = useUpdateTournamentMutation()
  const [updateScoring] = useUpdateTournamentScoringConfigMutation()
  const [updateAdmins] = useUpdateTournamentAdminsMutation()
  const tournament = data?.tournament
  const admins = (usersData?.items || []).filter((user) => user.isActive)

  async function handleSubmit(form) {
    try {
      await updateTournament({
        tournamentId,
        body: form.bannerFile
          ? buildTournamentFormData(form)
          : {
              name: form.name,
              description: form.description,
              bannerUrl: form.bannerUrl,
              organizer: form.organizer,
              venue: form.venue,
              tournamentDate: form.tournamentDate,
              registrationStartDate: form.registrationStartDate,
              registrationEndDate: form.registrationEndDate,
            },
      }).unwrap()
      await updateScoring({ tournamentId, ...form.scoringConfig }).unwrap()
      await updateAdmins({ tournamentId, assignedAdminIds: form.assignedAdminIds }).unwrap()
      await showSuccessAlert({
        title: 'Tournament updated',
        message: `${form.name} was updated successfully.`,
      })
      navigate(`/tournaments/${tournamentId}`)
    } catch (saveError) {
      await showErrorAlert({
        title: 'Unable to update tournament',
        message: getRequestErrorMessage(saveError, 'Unable to update tournament.'),
      })
    }
  }

  if (isLoading) {
    return <p className="ui-loading">Loading tournament...</p>
  }

  if (isError || !tournament) {
    return <p className="text-sm text-[var(--error)]">Unable to load this tournament.</p>
  }

  if (isReadOnlyTournament(tournament.status)) {
    return <p className="ui-loading">Completed and cancelled tournaments are read-only.</p>
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Tournaments"
        title="Edit Tournament"
        description={`Update ${tournament.name} without resetting unrelated scoring settings.`}
        actions={
          <ButtonLink to={`/tournaments/${tournament.id}`} variant="light" icon={ArrowLeft}>
            Back to Tournament Details
          </ButtonLink>
        }
      />
      <TournamentForm
        key={tournament.id}
        initialValues={tournamentToForm(tournament)}
        admins={admins}
        submitLabel="Update Tournament"
        isSubmitting={isSaving}
        onSubmit={handleSubmit}
        onCancel={() => navigate(`/tournaments/${tournamentId}`)}
      />
    </div>
  )
}
