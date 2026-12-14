import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { ApiError } from '../api/client'
import { Logo } from '../components/Logo'
import { OutlinedField } from '../components/OutlinedField'

export function LoginPage() {
  const { token, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const from = (location.state as { from?: string } | null)?.from ?? '/dashboard'
  if (token) return <Navigate to={from} replace />

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!email.trim() || !password) {
      setError('Please enter your login ID and password.')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      await login(email.trim(), password)
      navigate(from, { replace: true })
    } catch (err) {
      setError(
        err instanceof ApiError && (err.status === 401 || err.status === 400)
          ? 'Invalid login ID or password.'
          : err instanceof Error
            ? err.message
            : 'Login failed. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="relative flex min-h-full items-center bg-slate-800 bg-cover bg-center"
      style={{
        backgroundImage:
          "linear-gradient(rgba(20,28,30,.62), rgba(20,28,30,.62)), url('/login-bg.jpg'), linear-gradient(135deg,#3b4446 0%,#5c6567 45%,#2c3436 100%)",
      }}
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-12 px-8 py-12 lg:flex-row lg:px-24">
        <h1 className="text-4xl font-semibold leading-tight tracking-wide text-white lg:whitespace-nowrap lg:text-5xl">
          Welcome to the
          <br />
          Crowd Management System
        </h1>

        <div className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-2xl">
          <div className="relative flex h-24 items-center justify-center overflow-hidden bg-brand-800 text-white">
            <svg className="absolute inset-0 h-full w-full opacity-25" aria-hidden preserveAspectRatio="none" viewBox="0 0 400 100">
              <g stroke="#5fb0aa" strokeWidth="0.7" fill="none">
                <path d="M170 100 L215 60 L260 100 M215 60 L300 30 L360 100 M300 30 L400 10 M360 100 L400 60 M260 100 L300 30" />
              </g>
            </svg>
            <Logo className="relative" />
          </div>

          <form onSubmit={onSubmit} noValidate className="space-y-6 px-6 pb-6 pt-7">
            <OutlinedField
              label="Log In"
              required
              type="email"
              autoComplete="username"
              autoFocus
              value={email}
              invalid={!!error}
              onChange={(e) => { setEmail(e.target.value); setError(null) }}
            />
            <OutlinedField
              label="Password"
              required
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              invalid={!!error}
              onChange={(e) => { setPassword(e.target.value); setError(null) }}
              trailing={
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="rounded p-1 text-slate-700 hover:bg-slate-100"
                >
                  <EyeIcon off={showPassword} />
                </button>
              }
            />

            {error && (
              <p role="alert" className="-mt-2 text-sm text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="h-12 w-full rounded-md bg-brand-500 text-lg font-medium text-white transition hover:bg-brand-600 disabled:cursor-wait disabled:opacity-70"
            >
              {submitting ? 'Signing in…' : 'Login'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

function EyeIcon({ off }: { off: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
      {off && <path d="M4 4l16 16" strokeLinecap="round" />}
    </svg>
  )
}
