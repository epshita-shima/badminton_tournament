import { useMemo, useState } from 'react'
import { ChevronLeft, UserPlus } from 'lucide-react'
import { PageHeader } from '../components/common/PageHeader.jsx'
import { Card } from '../components/common/Card.jsx'
import { Button } from '../components/common/Button.jsx'
import { EmptyState } from '../components/common/EmptyState.jsx'
import { FormField, FormSummary } from '../components/common/FormField.jsx'
import { countFieldErrors } from '../utils/formErrors.js'
import { useAuth } from '../hooks/useAuth.js'
import {
  useChangeUserRoleMutation,
  useChangeUserStatusMutation,
  useCreateUserMutation,
  useGetUsersQuery,
  useUpdateUserMutation,
} from '../features/auth/authApi.js'
import { ROLE_LABELS, assignableRoles } from '../utils/authz.js'
import { getRequestErrorMessage, showErrorAlert, showSuccessAlert } from '../utils/alerts.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function canEditTarget(actor, target) {
  if (!actor || !target) {
    return false
  }

  if (actor.role === 'super_admin') {
    return true
  }

  return target.role !== 'super_admin'
}

const emptyForm = {
  name: '',
  email: '',
  password: '',
  role: 'viewer',
}

export function UsersPage() {
  const { user } = useAuth()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('')
  const [form, setForm] = useState(emptyForm)
  const [editingUser, setEditingUser] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [createErrors, setCreateErrors] = useState({ name: '', email: '', password: '', role: '' })
  const [createSummary, setCreateSummary] = useState('')
  const [editErrors, setEditErrors] = useState({ name: '', email: '' })

  const { data, isLoading, isError } = useGetUsersQuery({ page, limit: 8, search, role })
  const [createUser, { isLoading: isCreating }] = useCreateUserMutation()
  const [updateUser, { isLoading: isUpdating }] = useUpdateUserMutation()
  const [changeUserRole] = useChangeUserRoleMutation()
  const [changeUserStatus] = useChangeUserStatusMutation()

  const roles = useMemo(() => assignableRoles(user?.role), [user?.role])

  function updateForm(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setCreateErrors((current) => ({ ...current, [name]: '' }))
    setCreateSummary('')
  }

  async function handleCreate(event) {
    event.preventDefault()
    if (isCreating) return
    setError('')
    setMessage('')

    const nextErrors = { name: '', email: '', password: '', role: '' }
    if (!form.name.trim()) nextErrors.name = 'Enter a full name.'
    if (!form.email.trim()) nextErrors.email = 'Enter an email address.'
    else if (!EMAIL_PATTERN.test(form.email.trim())) nextErrors.email = 'Enter a valid email address.'
    if (!form.password) nextErrors.password = 'Enter a temporary password.'
    else if (form.password.length < 8) nextErrors.password = 'Password must be at least 8 characters.'
    if (!form.role) nextErrors.role = 'Select a role.'

    const errorCount = countFieldErrors(nextErrors)
    if (errorCount) {
      setCreateErrors(nextErrors)
      setCreateSummary(errorCount > 1 ? 'Please correct the highlighted fields before creating the user.' : '')
      return
    }

    try {
      await createUser({
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
      }).unwrap()
      setForm(emptyForm)
      setCreateErrors({ name: '', email: '', password: '', role: '' })
      setCreateSummary('')
      setMessage('User created.')
      await showSuccessAlert({
        title: 'User created',
        message: `${form.name.trim()} can now sign in with the temporary password.`,
      })
    } catch (createError) {
      const requestMessage = getRequestErrorMessage(createError, 'Unable to create user.')
      setError(requestMessage)
      await showErrorAlert({
        title: 'Unable to create user',
        message: requestMessage,
      })
    }
  }

  async function handleUpdate(event) {
    event.preventDefault()
    if (isUpdating) return
    setError('')
    setMessage('')

    const nextErrors = { name: '', email: '' }
    if (!editingUser.name.trim()) nextErrors.name = 'Enter a full name.'
    if (!editingUser.email.trim()) nextErrors.email = 'Enter an email address.'
    else if (!EMAIL_PATTERN.test(editingUser.email.trim())) nextErrors.email = 'Enter a valid email address.'
    if (countFieldErrors(nextErrors)) {
      setEditErrors(nextErrors)
      return
    }

    try {
      await updateUser({
        userId: editingUser.id,
        name: editingUser.name.trim(),
        email: editingUser.email.trim(),
      }).unwrap()
      setEditingUser(null)
      setEditErrors({ name: '', email: '' })
      setMessage('User updated.')
      await showSuccessAlert({
        title: 'User updated',
        message: 'The account details were saved successfully.',
      })
    } catch (updateError) {
      const requestMessage = getRequestErrorMessage(updateError, 'Unable to update user.')
      setError(requestMessage)
      await showErrorAlert({
        title: 'Unable to update user',
        message: requestMessage,
      })
    }
  }

  async function handleRoleChange(targetUser, nextRole) {
    if (!window.confirm(`Change ${targetUser.name}'s role to ${ROLE_LABELS[nextRole]}?`)) {
      return
    }

    try {
      await changeUserRole({ userId: targetUser.id, role: nextRole }).unwrap()
      setMessage('Role updated.')
    } catch (roleError) {
      setError(roleError?.data?.message || 'Unable to change role.')
    }
  }

  async function handleStatusChange(targetUser) {
    const nextStatus = !targetUser.isActive
    const action = nextStatus ? 'activate' : 'deactivate'
    if (!window.confirm(`Are you sure you want to ${action} ${targetUser.name}?`)) {
      return
    }

    try {
      await changeUserStatus({ userId: targetUser.id, isActive: nextStatus }).unwrap()
      setMessage(`User ${action}d.`)
    } catch (statusError) {
      setError(statusError?.data?.message || 'Unable to change account status.')
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administration"
        title="Users"
        description="Create accounts, assign roles, and control access to the operations console."
      />

      <Card>
        <h2 className="text-lg font-semibold tracking-tight">Create user</h2>
        <form className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4" onSubmit={handleCreate} noValidate>
          <FormField id="create-user-name" label="Name" required error={createErrors.name}>
            <input
              id="create-user-name"
              name="name"
              value={form.name}
              onChange={updateForm}
              placeholder="Full name"
              className="ui-input"
              aria-invalid={Boolean(createErrors.name) || undefined}
              aria-required="true"
            />
          </FormField>
          <FormField id="create-user-email" label="Email" required error={createErrors.email}>
            <input
              id="create-user-email"
              name="email"
              type="email"
              value={form.email}
              onChange={updateForm}
              placeholder="Email address"
              className="ui-input"
              aria-invalid={Boolean(createErrors.email) || undefined}
              aria-required="true"
            />
          </FormField>
          <FormField id="create-user-password" label="Temporary password" required error={createErrors.password} hint="At least 8 characters.">
            <input
              id="create-user-password"
              name="password"
              type="password"
              value={form.password}
              onChange={updateForm}
              placeholder="At least 8 characters"
              className="ui-input"
              autoComplete="new-password"
              aria-invalid={Boolean(createErrors.password) || undefined}
              aria-required="true"
            />
          </FormField>
          <FormField id="create-user-role" label="Role" required error={createErrors.role}>
            <select
              id="create-user-role"
              name="role"
              value={form.role}
              onChange={updateForm}
              className="ui-select"
              aria-invalid={Boolean(createErrors.role) || undefined}
              aria-required="true"
            >
              {roles.map((item) => (
                <option key={item} value={item}>
                  {ROLE_LABELS[item]}
                </option>
              ))}
            </select>
          </FormField>
          <div className="md:col-span-2 xl:col-span-4">
            <FormSummary message={createSummary} />
            <div className="mt-3">
              <Button type="submit" disabled={isCreating} icon={UserPlus}>
                {isCreating ? 'Creating...' : 'Create User'}
              </Button>
            </div>
          </div>
        </form>
      </Card>

      <Card padded={false} className="overflow-hidden">
        <div className="grid gap-3 px-5 py-5 md:grid-cols-2 md:px-6">
          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
            placeholder="Search by name or email"
            className="ui-input"
          />
          <select
            value={role}
            onChange={(event) => {
              setRole(event.target.value)
              setPage(1)
            }}
            className="ui-select"
          >
            <option value="">All roles</option>
            {Object.entries(ROLE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        {message && <p className="px-5 pb-3 text-sm text-[var(--success)] md:px-6">{message}</p>}
        {error && <p className="px-5 pb-3 text-sm text-[var(--error)] md:px-6">{error}</p>}
        {isLoading && <p className="ui-loading px-5 md:px-6">Loading users...</p>}
        {isError && <p className="px-5 pb-5 text-sm text-[var(--error)] md:px-6">Unable to load users.</p>}
        {!isLoading && data?.items?.length === 0 && (
          <div className="px-5 pb-5 md:px-6">
            <EmptyState title="No users match the current filters." description="Adjust the search or role filter to find an account." />
          </div>
        )}

        {data?.items?.length > 0 && (
          <div className="ui-table-wrap">
            <table className="ui-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((item) => {
                  const editable = canEditTarget(user, item)
                  const roleOptions = roles.includes(item.role) ? roles : [item.role, ...roles]

                  return (
                    <tr key={item.id}>
                      <td className="font-medium">{item.name}</td>
                      <td>{item.email}</td>
                      <td>
                        <select
                          value={item.role}
                          disabled={!editable}
                          onChange={(event) => handleRoleChange(item, event.target.value)}
                          className="ui-select min-h-9 py-1.5"
                        >
                          {roleOptions.map((roleOption) => (
                            <option key={roleOption} value={roleOption}>
                              {ROLE_LABELS[roleOption]}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-[0.7rem] font-semibold tracking-wide ${
                            item.isActive
                              ? 'bg-[var(--success-bg)] text-[var(--success)]'
                              : 'bg-[var(--error-bg)] text-[var(--error)]'
                          }`}
                        >
                          {item.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="date">{new Date(item.createdAt).toLocaleDateString()}</td>
                      <td>
                        <div className="flex gap-2">
                          <Button
                            variant="light"
                            size="sm"
                            disabled={!editable}
                            onClick={() => {
                              setEditingUser(item)
                              setEditErrors({ name: '', email: '' })
                            }}
                          >
                            Edit
                          </Button>
                          <Button
                            variant={item.isActive ? 'danger' : 'success'}
                            size="sm"
                            disabled={!editable || item.id === user?.id}
                            onClick={() => handleStatusChange(item)}
                          >
                            {item.isActive ? 'Deactivate' : 'Activate'}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 px-5 py-4 md:px-6">
          <Button variant="light" size="sm" disabled={page <= 1} onClick={() => setPage((current) => current - 1)} icon={ChevronLeft}>
            Previous
          </Button>
          <p className="text-sm text-[var(--text-secondary)]">
            Page {data?.pagination?.page || 1} of {data?.pagination?.pages || 1}
          </p>
          <Button
            variant="light"
            size="sm"
            disabled={page >= (data?.pagination?.pages || 1)}
            onClick={() => setPage((current) => current + 1)}
          >
            Next
          </Button>
        </div>
      </Card>

      {editingUser && (
        <div className="ui-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="edit-user-title">
          <Card className="ui-modal-card">
            <h2 id="edit-user-title" className="ui-modal-title">
              Edit user
            </h2>
            <form className="mt-5 grid gap-4" onSubmit={handleUpdate} noValidate>
              <FormField id="edit-user-name" label="Name" required error={editErrors.name}>
                <input
                  id="edit-user-name"
                  value={editingUser.name}
                  onChange={(event) => {
                    setEditingUser((current) => ({ ...current, name: event.target.value }))
                    setEditErrors((current) => ({ ...current, name: '' }))
                  }}
                  className="ui-input"
                  aria-invalid={Boolean(editErrors.name) || undefined}
                  aria-required="true"
                />
              </FormField>
              <FormField id="edit-user-email" label="Email" required error={editErrors.email}>
                <input
                  id="edit-user-email"
                  type="email"
                  value={editingUser.email}
                  onChange={(event) => {
                    setEditingUser((current) => ({ ...current, email: event.target.value }))
                    setEditErrors((current) => ({ ...current, email: '' }))
                  }}
                  className="ui-input"
                  aria-invalid={Boolean(editErrors.email) || undefined}
                  aria-required="true"
                />
              </FormField>
              <div className="ui-modal-actions">
                <Button type="submit" disabled={isUpdating}>
                  {isUpdating ? 'Saving...' : 'Update User'}
                </Button>
                <Button type="button" variant="light" onClick={() => setEditingUser(null)} disabled={isUpdating}>
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  )
}
