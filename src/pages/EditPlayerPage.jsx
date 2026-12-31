import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { PageHeader } from '../components/common/PageHeader.jsx'
import { Card } from '../components/common/Card.jsx'
import { Button, ButtonLink } from '../components/common/Button.jsx'
import { FormField } from '../components/common/FormField.jsx'
import { PlayerAvatar } from '../components/players/PlayerAvatar.jsx'
import { useGetPlayerQuery, useUpdatePlayerMutation, useUploadPlayerPhotoMutation } from '../features/players/playerApi.js'
import { validateTournamentImage } from '../utils/tournamentImage.js'
import { getRequestErrorMessage, showErrorAlert, showSuccessAlert } from '../utils/alerts.js'

function EditPlayerForm({ player }) {
  const navigate = useNavigate()
  const [updatePlayer, { isLoading: isSaving }] = useUpdatePlayerMutation()
  const [uploadPhoto, { isLoading: isUploading }] = useUploadPlayerPhotoMutation()
  const [form, setForm] = useState({
    name: player.name || '',
    employeeId: player.employeeId || '',
    phone: player.phone || '',
    department: player.department || '',
    profileImage: player.profileImage || '',
  })
  const [errors, setErrors] = useState({ name: '', photo: '' })

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    if (name === 'name') {
      setErrors((current) => ({ ...current, name: '' }))
    }
  }

  async function handlePhoto(event) {
    const file = event.target.files?.[0]
    if (!file) return
    const validationError = validateTournamentImage(file)
    if (validationError) {
      setErrors((current) => ({ ...current, photo: validationError.replace('Tournament image', 'Player photo') }))
      return
    }
    try {
      const result = await uploadPhoto(file).unwrap()
      setForm((current) => ({ ...current, profileImage: result.profileImage }))
      setErrors((current) => ({ ...current, photo: '' }))
    } catch (uploadError) {
      const message = getRequestErrorMessage(uploadError, 'Unable to upload player photo.')
      setErrors((current) => ({ ...current, photo: message }))
      await showErrorAlert({
        title: 'Unable to upload player photo',
        message,
      })
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSaving || isUploading) return

    if (!form.name.trim()) {
      setErrors((current) => ({ ...current, name: 'Enter a player name.' }))
      return
    }

    try {
      await updatePlayer({ playerId: player.id, ...form, name: form.name.trim() }).unwrap()
      await showSuccessAlert({
        title: 'Player updated',
        message: `${form.name.trim()} was updated successfully.`,
      })
      navigate(`/manage/players/${player.id}`)
    } catch (saveError) {
      await showErrorAlert({
        title: 'Unable to update player',
        message: getRequestErrorMessage(saveError, 'Unable to update player.'),
      })
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Players"
        title="Edit Player"
        description={`Update ${player.name} without changing tournament membership.`}
        actions={
          <ButtonLink to={`/manage/players/${player.id}`} variant="light" icon={ArrowLeft}>
            Back to Player Profile
          </ButtonLink>
        }
      />
      <Card>
        <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit} noValidate>
          <FormField id="player-name" label="Player Name" required error={errors.name} className="md:col-span-2">
            <input
              id="player-name"
              name="name"
              value={form.name}
              onChange={updateField}
              className="ui-input"
              maxLength={120}
              aria-invalid={Boolean(errors.name) || undefined}
              aria-required="true"
            />
          </FormField>
          <FormField id="player-employee-id" label="Employee ID" optional>
            <input
              id="player-employee-id"
              name="employeeId"
              value={form.employeeId}
              onChange={updateField}
              className="ui-input"
              maxLength={40}
            />
          </FormField>
          <FormField id="player-phone" label="Phone Number" optional>
            <input
              id="player-phone"
              name="phone"
              type="tel"
              value={form.phone}
              onChange={updateField}
              className="ui-input"
              maxLength={30}
            />
          </FormField>
          <FormField id="player-department" label="Department" optional>
            <input
              id="player-department"
              name="department"
              value={form.department}
              onChange={updateField}
              className="ui-input"
              maxLength={80}
            />
          </FormField>
          <FormField id="player-photo" label="Player Photo" optional error={errors.photo} hint="JPG, PNG, or WebP.">
            <input
              id="player-photo"
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={handlePhoto}
              className="ui-input"
              disabled={isUploading || isSaving}
              aria-invalid={Boolean(errors.photo) || undefined}
            />
          </FormField>
          <div className="md:col-span-2">
            <PlayerAvatar player={{ name: form.name, profileImage: form.profileImage }} size="lg" />
          </div>
          <div className="md:col-span-2 flex flex-wrap gap-2">
            <Button type="submit" disabled={isSaving || isUploading}>
              {isSaving ? 'Saving...' : isUploading ? 'Uploading photo...' : 'Update Player'}
            </Button>
            <Button type="button" variant="light" onClick={() => navigate(`/manage/players/${player.id}`)} disabled={isSaving}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}

export function EditPlayerPage() {
  const { playerId } = useParams()
  const { data, isLoading, isError } = useGetPlayerQuery(playerId)

  if (isLoading) return <p className="ui-loading">Loading player...</p>
  if (isError || !data?.player) return <p className="text-sm text-[var(--error)]">Unable to load this player.</p>

  return <EditPlayerForm key={data.player.id} player={data.player} />
}
