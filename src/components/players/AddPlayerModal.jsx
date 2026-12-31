import { useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { Button } from '../common/Button.jsx'
import { Card } from '../common/Card.jsx'
import { FormField } from '../common/FormField.jsx'
import { PlayerAvatar } from './PlayerAvatar.jsx'
import { useGetPlayersQuery, useUploadPlayerPhotoMutation } from '../../features/players/playerApi.js'
import { validateTournamentImage } from '../../utils/tournamentImage.js'
import { getRequestErrorMessage, showErrorAlert } from '../../utils/alerts.js'

const emptyForm = {
  name: '',
  employeeId: '',
  phone: '',
  department: '',
  profileImage: '',
}

export function AddPlayerModal({ open, onClose, onSave }) {
  const [form, setForm] = useState(emptyForm)
  const [preview, setPreview] = useState('')
  const [errors, setErrors] = useState({ name: '', photo: '' })
  const [uploadPhoto, { isLoading: isUploading }] = useUploadPlayerPhotoMutation()
  const searchTerm = form.employeeId || form.phone || form.name
  const { data } = useGetPlayersQuery(
    { page: 1, limit: 5, search: searchTerm, isActive: true },
    { skip: !open || !searchTerm.trim() },
  )

  const matches = useMemo(() => data?.items || [], [data])

  if (!open) {
    return null
  }

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    if (name === 'name') {
      setErrors((current) => ({ ...current, name: '' }))
    }
  }

  async function handlePhoto(event) {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }

    const validationError = validateTournamentImage(file)
    if (validationError) {
      setErrors((current) => ({ ...current, photo: validationError.replace('Tournament image', 'Player photo') }))
      return
    }

    try {
      const result = await uploadPhoto(file).unwrap()
      setForm((current) => ({ ...current, profileImage: result.profileImage }))
      setPreview(URL.createObjectURL(file))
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

  function handleSave(event) {
    event.preventDefault()
    event.stopPropagation()
    if (isUploading) return
    if (!form.name.trim()) {
      setErrors((current) => ({ ...current, name: 'Enter a player name.' }))
      return
    }

    onSave({
      ...form,
      name: form.name.trim(),
      staged: true,
      id: `staged-${Date.now()}`,
    })
    setForm(emptyForm)
    setPreview('')
    setErrors({ name: '', photo: '' })
  }

  return createPortal(
    <div className="ui-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="add-player-title">
      <Card className="ui-modal-card">
        <h2 id="add-player-title" className="ui-modal-title">
          Add new player
        </h2>
        <p className="ui-modal-copy">
          If this player already exists, select the existing record instead of creating a duplicate.
        </p>

        {matches.length > 0 && (
          <div className="mt-4 rounded-xl border border-[var(--border)] p-3">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)]">Possible existing players</p>
            <div className="mt-3 space-y-2">
              {matches.map((player) => (
                <button
                  key={player.id}
                  type="button"
                  className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-[var(--hover-bg)]"
                  onClick={() => onSave(player)}
                >
                  <PlayerAvatar player={player} />
                  <span>
                    <span className="block text-sm font-medium">{player.name}</span>
                    <span className="block text-xs text-[var(--text-secondary)]">
                      {[player.employeeId, player.phone, player.department].filter(Boolean).join(' · ') || 'No extra details'}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        <form className="mt-5 grid gap-4" onSubmit={handleSave} noValidate>
          <FormField id="add-player-name" label="Player Name" required error={errors.name}>
            <input
              id="add-player-name"
              name="name"
              value={form.name}
              onChange={updateField}
              className="ui-input"
              maxLength={120}
              aria-invalid={Boolean(errors.name) || undefined}
              aria-required="true"
            />
          </FormField>
          <div className="grid gap-4 md:grid-cols-2">
            <FormField id="add-player-employee-id" label="Employee ID" optional>
              <input
                id="add-player-employee-id"
                name="employeeId"
                value={form.employeeId}
                onChange={updateField}
                className="ui-input"
                maxLength={40}
              />
            </FormField>
            <FormField id="add-player-phone" label="Phone Number" optional>
              <input
                id="add-player-phone"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={updateField}
                className="ui-input"
                maxLength={30}
              />
            </FormField>
          </div>
          <FormField id="add-player-department" label="Department" optional>
            <input
              id="add-player-department"
              name="department"
              value={form.department}
              onChange={updateField}
              className="ui-input"
              maxLength={80}
            />
          </FormField>
          <FormField id="add-player-photo" label="Player Photo" optional error={errors.photo} hint="JPG, PNG, or WebP.">
            <input
              id="add-player-photo"
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={handlePhoto}
              className="ui-input"
              disabled={isUploading}
              aria-invalid={Boolean(errors.photo) || undefined}
            />
          </FormField>
          {(preview || form.profileImage) && (
            <div className="flex items-center gap-3">
              {preview ? (
                <img src={preview} alt="Player preview" className="h-14 w-14 rounded-full object-cover" />
              ) : (
                <PlayerAvatar player={{ name: form.name, profileImage: form.profileImage }} size="lg" />
              )}
            </div>
          )}
          <div className="ui-modal-actions">
            <Button type="submit" disabled={isUploading}>
              {isUploading ? 'Uploading photo...' : 'Use this player'}
            </Button>
            <Button
              type="button"
              variant="light"
              onClick={() => {
                setForm(emptyForm)
                setPreview('')
                setErrors({ name: '', photo: '' })
                onClose()
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>,
    document.body,
  )
}
