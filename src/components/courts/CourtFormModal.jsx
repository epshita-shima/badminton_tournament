import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Button } from '../common/Button.jsx'
import { Card } from '../common/Card.jsx'
import { FormField, FormSummary } from '../common/FormField.jsx'
import { countFieldErrors } from '../../utils/formErrors.js'

export function CourtFormModal({ open, court, isSubmitting, onClose, onSubmit }) {
  if (!open) {
    return null
  }

  return <CourtFormModalInner court={court} isSubmitting={isSubmitting} onClose={onClose} onSubmit={onSubmit} />
}

function CourtFormModalInner({ court, isSubmitting, onClose, onSubmit }) {
  const [form, setForm] = useState({
    name: court?.name || '',
    code: court?.code || '',
    description: court?.description || '',
  })
  const [errors, setErrors] = useState({ name: '', code: '' })
  const [summary, setSummary] = useState('')

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
    setSummary('')
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (isSubmitting) return

    const nextErrors = { name: '', code: '' }
    if (!form.name.trim()) nextErrors.name = 'Enter a court name.'
    if (!form.code.trim()) nextErrors.code = 'Enter a court code.'
    const errorCount = countFieldErrors(nextErrors)
    if (errorCount) {
      setErrors(nextErrors)
      setSummary(errorCount > 1 ? 'Please correct the highlighted fields before saving.' : '')
      return
    }

    onSubmit({
      name: form.name.trim(),
      code: form.code.trim().toUpperCase(),
      description: form.description.trim(),
    })
  }

  return createPortal(
    <div className="ui-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="court-form-title">
      <Card className="ui-modal-card">
        <h2 id="court-form-title" className="ui-modal-title">
          {court ? 'Edit court' : 'Create court'}
        </h2>
        <p className="ui-modal-copy">
          {court ? 'Update court details without changing match history.' : 'Add a court that can receive match assignments.'}
        </p>
        <form className="mt-5 grid gap-4" onSubmit={handleSubmit} noValidate>
          <FormField id="court-name" label="Court Name" required error={errors.name}>
            <input
              id="court-name"
              name="name"
              value={form.name}
              onChange={updateField}
              className="ui-input"
              placeholder="Court 01"
              aria-invalid={Boolean(errors.name) || undefined}
              aria-required="true"
            />
          </FormField>
          <FormField id="court-code" label="Court Code" required error={errors.code} hint="A short unique code such as C01.">
            <input
              id="court-code"
              name="code"
              value={form.code}
              onChange={updateField}
              className="ui-input"
              placeholder="C01"
              aria-invalid={Boolean(errors.code) || undefined}
              aria-required="true"
            />
          </FormField>
          <FormField id="court-description" label="Description" optional>
            <textarea
              id="court-description"
              name="description"
              value={form.description}
              onChange={updateField}
              className="ui-textarea"
              rows={3}
              maxLength={300}
              placeholder="Optional court notes"
            />
          </FormField>
          <FormSummary message={summary} />
          <div className="ui-modal-actions">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : court ? 'Update Court' : 'Create Court'}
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
