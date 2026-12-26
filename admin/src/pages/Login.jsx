import { useContext, useState } from 'react'
import { AdminContext, DoctorContext, backendUrl } from '../context/store'
import axios from 'axios'
import Brand from '../components/Brand'
export default function Login() {
  const { setAToken } = useContext(AdminContext)
  const { setDToken } = useContext(DoctorContext)
  const [role, setRole] = useState('Admin')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function login(e) {
    e.preventDefault()
    const body = Object.fromEntries(new FormData(e.currentTarget))
    setBusy(true)
    try {
      const { data } = await axios.post(backendUrl + '/api/' + role.toLowerCase() + '/login', body, {
        timeout: 15000,
      })
      if (!data.success || !data.token) return setError(data.message || 'Unable to sign in.')
      const admin = role === 'Admin'
      localStorage.setItem(admin ? 'aToken' : 'dToken', data.token)
      if (admin) setAToken(data.token)
      else setDToken(data.token)
    } catch {
      setError('Could not reach the server. Please try again.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-blue-50 to-blue-100">
      <form
        onSubmit={login}
        className="flex flex-col gap-5 w-full max-w-md bg-white rounded-3xl p-7 md:p-10 shadow-xl shadow-blue-900/5"
      >
        <Brand />
        <h1 className="text-3xl font-bold">Staff sign in</h1>
        <div className="flex rounded-xl bg-slate-100 p-1">
          {['Admin', 'Doctor'].map((r) => (
            <button
              type="button"
              key={r}
              aria-pressed={r === role}
              className="flex-1 rounded-lg font-semibold py-2 aria-pressed:bg-white aria-pressed:shadow-sm aria-pressed:text-primary"
              disabled={busy}
              onClick={() => {
                setRole(r)
                setError('')
              }}
            >
              {r}
            </button>
          ))}
        </div>
        <label>
          Email address
          <input
            name="email"
            className="w-full border mt-2 rounded-xl p-3"
            type="email"
            autoComplete="email"
            required
          />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            className="w-full border mt-2 rounded-xl p-3"
            autoComplete="current-password"
            required
          />
        </label>
        {error && (
          <p role="alert" className="text-red-700">
            {error}
          </p>
        )}
        <button
          className="bg-primary hover:bg-primary-dark text-white font-semibold rounded-xl p-3"
          disabled={busy}
        >
          {busy ? 'Signing in…' : 'Sign in as ' + role.toLowerCase()}
        </button>
      </form>
    </main>
  )
}
