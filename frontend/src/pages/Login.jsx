import { useContext, useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import axios from 'axios'
import { Eye, EyeOff } from 'lucide-react'
import { AppContext } from '../context/store'
export default function Login() {
  const { backendUrl, token, login } = useContext(AppContext)
  const { state, pathname } = useLocation()
  const signup = pathname === '/signup'
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  if (token) return <Navigate replace to={state?.from || '/'} state={state?.selection} />
  async function submit(e) {
    e.preventDefault()
    const { email, password, name, confirm } = Object.fromEntries(new FormData(e.currentTarget))
    if (signup && (!name.trim() || password !== confirm))
      return setError(!name.trim() ? 'Enter your name.' : 'Passwords do not match.')
    setBusy(true)
    setError('')
    try {
      const { data } = await axios.post(
        backendUrl + '/api/user/' + (signup ? 'register' : 'login'),
        { email: email.trim(), password, name: name?.trim() },
        { timeout: 20000 },
      )
      if (data.success && data.token) login(data.token)
      else setError(data.message || 'Could not sign in. Please try again.')
    } catch {
      setError('Unable to reach the server. Please try again.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="auth">
      <form className="panel stack" onSubmit={submit}>
        <h1>{signup ? 'Create an account' : 'Welcome back'}</h1>
        <p>
          {state?.from?.startsWith('/appointment/')
            ? 'Continue to your selected appointment.'
            : 'Manage your appointments with DocPlus.'}
        </p>
        {signup && (
          <label>
            Full name
            <input required name="name" autoComplete="name" />
          </label>
        )}
        <label>
          Email address
          <input required name="email" type="email" autoComplete="email" />
        </label>
        <label>
          Password
          <span className="password">
            <input
              required
              name="password"
              type={show ? 'text' : 'password'}
              minLength={signup ? 8 : undefined}
              placeholder={signup ? 'At least 8 characters' : ''}
              autoComplete={signup ? 'new-password' : 'current-password'}
            />
            <button
              type="button"
              aria-label={show ? 'Hide password' : 'Show password'}
              onClick={() => setShow(!show)}
            >
              {show ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </span>
        </label>
        {signup && (
          <label>
            Confirm password
            <input
              required
              name="confirm"
              type={show ? 'text' : 'password'}
              autoComplete="new-password"
            />
          </label>
        )}
        {error && <p role="alert">{error}</p>}
        <button className="btn" disabled={busy}>
          {busy ? 'Please wait…' : signup ? 'Create account' : 'Log in'}
        </button>
        <p>
          {signup ? 'Already registered?' : 'New to DocPlus?'}{' '}
          <Link className="link" to={signup ? '/login' : '/signup'} state={state}>
            {signup ? 'Log in' : 'Sign up'}
          </Link>
        </p>
      </form>
    </div>
  )
}
