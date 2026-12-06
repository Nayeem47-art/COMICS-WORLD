import { useState } from 'react'
import { Link } from 'react-router-dom'
import TextField from '../components/TextField'
import { useAuth } from '../auth/AuthContext'

// One form used by both the Login and Register pages.
// After a good login, App.jsx moves the user to "My comics" by itself.
export default function AuthForm({ mode }) {
  const { login, register } = useAuth()
  const isRegister = mode === 'register'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (isRegister && password !== confirm) return setError('The two passwords do not match.')
    setBusy(true)
    try {
      if (isRegister) await register(email, password)
      else await login(email, password)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="mx-auto flex min-h-[calc(100vh-10rem)] max-w-md items-center px-4 py-10">
      <form onSubmit={handleSubmit} className="neon-card w-full space-y-5 p-6 sm:p-8" noValidate>
        <div>
          <h1 className="font-display text-2xl font-black text-white">
            {isRegister ? 'Create account' : 'Welcome back'}
          </h1>
          <p className="mt-1 text-violet-200/80">
            {isRegister ? 'Make an account to publish your own comics.' : 'Log in to publish and manage your comics.'}
          </p>
        </div>
        <TextField id="email" label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        <TextField id="password" label="Password" type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" />
        {isRegister && (
          <TextField id="confirm" label="Confirm password" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        )}
        {isRegister && (
          <p className="text-sm text-violet-200/60">Password needs 8+ characters with a capital letter, a small letter and a number.</p>
        )}
        {error && <p role="alert" className="text-neon-pink">{error}</p>}
        <button type="submit" disabled={busy} className="btn-neon w-full">
          {busy ? 'Please wait...' : isRegister ? 'Create account' : 'Log in'}
        </button>
        <p className="text-center text-violet-200/80">
          {isRegister ? 'Already have an account?' : 'New to Comics World?'}{' '}
          <Link to={isRegister ? '/login' : '/register'} className="font-semibold text-neon-cyan hover:underline">
            {isRegister ? 'Log in' : 'Create account'}
          </Link>
        </p>
      </form>
    </main>
  )
}
