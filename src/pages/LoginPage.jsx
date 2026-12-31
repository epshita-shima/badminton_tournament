import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { LogIn } from 'lucide-react'
import { Logo } from '../components/common/Logo.jsx'
import { ThemeToggle } from '../components/common/ThemeToggle.jsx'
import { Card } from '../components/common/Card.jsx'
import { Button } from '../components/common/Button.jsx'
import { useLoginMutation } from '../features/auth/authApi.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

export function LoginPage() {
  useDocumentTitle('Sign in')
  const navigate = useNavigate()
  const location = useLocation()
  const [login, { isLoading }] = useLoginMutation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!form.email.trim() || !form.password) {
      setError('Email and password are required.')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Enter a valid email address.')
      return
    }

    try {
      await login({
        email: form.email.trim(),
        password: form.password,
      }).unwrap()
      setSuccess('Signed in successfully.')
      navigate(location.state?.from?.pathname || '/', { replace: true })
    } catch (loginError) {
      setError(loginError?.data?.message || 'Unable to sign in.')
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[var(--bg-primary)] px-4 py-10 text-[var(--text-primary)]">
      <div className="absolute inset-x-0 top-0 h-1" style={{ background: 'var(--btn-gradient)' }} />
      <div className="absolute right-4 top-5">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-[26rem]">
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>
        <Card>
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
            Secure access
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">Sign in</h1>
          <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
            Use your assigned account to enter the championship operations console.
          </p>

          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <label className="block">
              <span className="ui-label">Email</span>
              <input
                name="email"
                type="email"
                autoComplete="username"
                required
                value={form.email}
                onChange={updateField}
                className="ui-input"
              />
            </label>
            <label className="block">
              <span className="ui-label">Password</span>
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={form.password}
                onChange={updateField}
                className="ui-input"
              />
            </label>

            {error && <p className="text-sm text-[var(--error)]">{error}</p>}
            {success && <p className="text-sm text-[var(--success)]">{success}</p>}

            <Button type="submit" disabled={isLoading} className="w-full" icon={LogIn} size="lg">
              {isLoading ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>
          <p className="mt-5 text-center text-sm text-[var(--text-secondary)]">
            <Link to="/players" className="font-medium text-[var(--accent)]">
              Browse the public player directory
            </Link>
          </p>
        </Card>
      </div>
    </div>
  )
}
