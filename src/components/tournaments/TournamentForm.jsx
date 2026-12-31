import { useMemo, useState } from 'react'
import { Save } from 'lucide-react'
import { Card } from '../common/Card.jsx'
import { Button } from '../common/Button.jsx'
import { DateField } from '../common/DateField.jsx'
import { FormField, FormSummary } from '../common/FormField.jsx'
import { countFieldErrors } from '../../utils/formErrors.js'
import { TournamentImageUpload } from './TournamentImageUpload.jsx'
import { DEFAULT_SCORING_CONFIG } from '../../utils/tournaments.js'
import { validateTournamentImage } from '../../utils/tournamentImage.js'

function emptyForm() {
  return {
    name: '',
    description: '',
    bannerUrl: '',
    organizer: '',
    venue: '',
    tournamentDate: '',
    registrationStartDate: '',
    registrationEndDate: '',
    scoringConfig: { ...DEFAULT_SCORING_CONFIG },
    assignedAdminIds: [],
  }
}

function emptyErrors() {
  return {
    name: '',
    venue: '',
    tournamentDate: '',
    registrationStartDate: '',
    registrationEndDate: '',
    maximumPoints: '',
    banner: '',
  }
}

export function TournamentForm({
  initialValues,
  admins = [],
  submitLabel,
  isSubmitting,
  onSubmit,
  onCancel,
  includeScoring = true,
  includeAdmins = true,
}) {
  const [form, setForm] = useState(initialValues || emptyForm())
  const [bannerFile, setBannerFile] = useState(null)
  const [bannerError, setBannerError] = useState('')
  const [errors, setErrors] = useState(emptyErrors)
  const [summary, setSummary] = useState('')

  const selectedAdmins = useMemo(() => new Set(form.assignedAdminIds), [form.assignedAdminIds])

  function clearFieldError(name) {
    setErrors((current) => (current[name] ? { ...current, [name]: '' } : current))
    setSummary('')
  }

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    clearFieldError(name)
  }

  function updateDate(name, value) {
    setForm((current) => ({ ...current, [name]: value }))
    clearFieldError(name)
    if (name === 'registrationStartDate' || name === 'tournamentDate') {
      clearFieldError('registrationEndDate')
    }
  }

  function toggleAdmin(adminId) {
    setForm((current) => {
      const exists = current.assignedAdminIds.includes(adminId)
      return {
        ...current,
        assignedAdminIds: exists
          ? current.assignedAdminIds.filter((id) => id !== adminId)
          : [...current.assignedAdminIds, adminId],
      }
    })
  }

  function validate() {
    const next = emptyErrors()
    if (!form.name.trim()) next.name = 'Enter a tournament name.'
    if (!form.venue.trim()) next.venue = 'Enter a venue.'
    if (!form.tournamentDate) next.tournamentDate = 'Select a tournament date.'
    if (!form.registrationStartDate) next.registrationStartDate = 'Select a registration start date.'
    if (!form.registrationEndDate) next.registrationEndDate = 'Select a registration end date.'
    if (form.registrationStartDate && form.registrationEndDate && form.registrationStartDate > form.registrationEndDate) {
      next.registrationEndDate = 'Registration start date must not be after registration end date.'
    }
    if (form.registrationEndDate && form.tournamentDate && form.registrationEndDate > form.tournamentDate) {
      next.registrationEndDate = 'Registration end date must not be after the tournament date.'
    }
    if (bannerFile) {
      next.banner = validateTournamentImage(bannerFile) || ''
    }
    return next
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSubmitting) return

    const nextErrors = validate()
    const errorCount = countFieldErrors(nextErrors)
    if (errorCount) {
      setErrors(nextErrors)
      setBannerError(nextErrors.banner)
      setSummary(errorCount > 1 ? 'Please correct the highlighted fields before saving.' : '')
      return
    }

    setErrors(emptyErrors())
    setBannerError('')
    setSummary('')
    await onSubmit({
      ...form,
      name: form.name.trim(),
      venue: form.venue.trim(),
      bannerFile,
      bannerUrl: bannerFile ? form.bannerUrl : form.bannerUrl,
    })
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit} noValidate>
      <Card>
        <h2 className="text-lg font-semibold tracking-tight">Basic Information</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <FormField id="tournament-name" label="Tournament Name" required error={errors.name} className="md:col-span-2">
            <input
              id="tournament-name"
              name="name"
              value={form.name}
              onChange={updateField}
              className="ui-input"
              aria-invalid={Boolean(errors.name) || undefined}
              aria-required="true"
              autoComplete="off"
            />
          </FormField>
          <FormField id="tournament-description" label="Description" optional className="md:col-span-2">
            <textarea
              id="tournament-description"
              name="description"
              value={form.description}
              onChange={updateField}
              rows={4}
              className="ui-textarea"
              maxLength={2000}
            />
          </FormField>
          <TournamentImageUpload
            file={bannerFile}
            existingUrl={form.bannerUrl}
            error={bannerError || errors.banner}
            disabled={isSubmitting}
            onSelect={(file) => {
              setBannerFile(file)
              setBannerError('')
              clearFieldError('banner')
            }}
            onRemove={() => {
              setBannerFile(null)
              setBannerError('')
              clearFieldError('banner')
              setForm((current) => ({ ...current, bannerUrl: '' }))
            }}
            onError={(message) => {
              setBannerError(message)
              setErrors((current) => ({ ...current, banner: message }))
            }}
          />
          <FormField id="tournament-organizer" label="Organizer" optional>
            <input
              id="tournament-organizer"
              name="organizer"
              value={form.organizer}
              onChange={updateField}
              className="ui-input"
              maxLength={160}
            />
          </FormField>
          <FormField id="tournament-venue" label="Venue" required error={errors.venue} className="md:col-span-2">
            <input
              id="tournament-venue"
              name="venue"
              value={form.venue}
              onChange={updateField}
              className="ui-input"
              aria-invalid={Boolean(errors.venue) || undefined}
              aria-required="true"
            />
          </FormField>
        </div>
      </Card>

      <Card>
        <h2 className="text-lg font-semibold tracking-tight">Tournament Schedule</h2>
        <FormField id="tournament-date" label="Tournament Date" required error={errors.tournamentDate} className="mt-5 max-w-sm">
          <DateField
            id="tournament-date"
            value={form.tournamentDate}
            onChange={(value) => updateDate('tournamentDate', value)}
            placeholder="Select tournament date"
            invalid={Boolean(errors.tournamentDate)}
            disabled={isSubmitting}
          />
        </FormField>
      </Card>

      <Card>
        <h2 className="text-lg font-semibold tracking-tight">Registration Period</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <FormField id="registration-start-date" label="Registration Start Date" required error={errors.registrationStartDate}>
            <DateField
              id="registration-start-date"
              value={form.registrationStartDate}
              onChange={(value) => updateDate('registrationStartDate', value)}
              placeholder="Select registration start"
              invalid={Boolean(errors.registrationStartDate)}
              disabled={isSubmitting}
            />
          </FormField>
          <FormField id="registration-end-date" label="Registration End Date" required error={errors.registrationEndDate}>
            <DateField
              id="registration-end-date"
              value={form.registrationEndDate}
              onChange={(value) => updateDate('registrationEndDate', value)}
              placeholder="Select registration end"
              invalid={Boolean(errors.registrationEndDate)}
              disabled={isSubmitting}
            />
          </FormField>
        </div>
      </Card>

      {includeScoring && (
        <Card>
          <h2 className="text-lg font-semibold tracking-tight">Scoring Configuration</h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Official match rules are fixed for every tournament.
          </p>
          <dl className="mt-5 grid gap-4 text-sm md:grid-cols-2 xl:grid-cols-3">
            <div>
              <dt className="ui-label">Best of</dt>
              <dd className="mt-1 font-semibold">3 sets</dd>
            </div>
            <div>
              <dt className="ui-label">Set rule</dt>
              <dd className="mt-1 font-semibold">First team to 15 wins the set</dd>
            </div>
            <div>
              <dt className="ui-label">Match rule</dt>
              <dd className="mt-1 font-semibold">First team to win 2 sets</dd>
            </div>
            <div>
              <dt className="ui-label">Maximum points</dt>
              <dd className="mt-1 font-semibold">15</dd>
            </div>
            <div>
              <dt className="ui-label">Scoring system</dt>
              <dd className="mt-1 font-semibold">Rally point</dd>
            </div>
          </dl>
        </Card>
      )}

      {includeAdmins && (
        <Card>
          <h2 className="text-lg font-semibold tracking-tight">Tournament Administrators</h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">Optional. Assign one or more tournament admins if needed.</p>
          <div className="mt-5 space-y-2">
            {admins.length === 0 && (
              <p className="text-sm text-[var(--text-secondary)]">No active tournament admins are available.</p>
            )}
            {admins.map((admin) => (
              <label
                key={admin.id}
                className="flex items-center gap-3 rounded-xl border border-[var(--border)] px-3 py-2.5 transition-colors hover:bg-[var(--hover-bg)]"
              >
                <input
                  type="checkbox"
                  checked={selectedAdmins.has(admin.id)}
                  onChange={() => toggleAdmin(admin.id)}
                />
                <span className="text-sm">
                  {admin.name} · {admin.email}
                </span>
              </label>
            ))}
          </div>
        </Card>
      )}

      <FormSummary message={summary} />

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={isSubmitting} icon={Save}>
          {isSubmitting ? (bannerFile ? 'Uploading image...' : 'Saving...') : submitLabel}
        </Button>
        <Button type="button" variant="light" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
