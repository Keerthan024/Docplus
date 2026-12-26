import { useContext, useEffect, useState } from 'react'
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom'
import { Menu, X, Sun, Moon, LogOut, UserRound } from 'lucide-react'
import Brand from './Brand'
import { AppContext } from '../context/store'

export default function Navbar() {
  const { token, login } = useContext(AppContext)
  const navigate = useNavigate()
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const [dark, setDark] = useState(() => localStorage.theme === 'dark')
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])
  useEffect(() => {
    setOpen(false)
  }, [location])
  const logout = () => {
    login(null)
    navigate('/')
  }
  return (
    <header
      className="mast"
      onKeyDown={(e) => {
        if (e.key === 'Escape') setOpen(false)
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
    >
      <div className="wrap nav-bar">
        <Brand />
        <nav id="navigation" className={open ? 'open' : ''}>
          <NavLink to="/">Home</NavLink>
          <NavLink to="/doctors">Find doctors</NavLink>
          <NavLink to="/my-appointments">My appointments</NavLink>
          <NavLink to="/about">About us</NavLink>
          <NavLink to="/contact">Contact</NavLink>
          {token ? (
            <button className="mobile" onClick={logout}>
              Sign out
            </button>
          ) : (
            <Link className="mobile" to="/signup">
              Create account
            </Link>
          )}
        </nav>
        <div className="actions">
          <button
            className="theme"
            aria-label={dark ? 'Use light mode' : 'Use dark mode'}
            onClick={() => {
              localStorage.theme = dark ? 'light' : 'dark'
              setDark(!dark)
            }}
          >
            {dark ? <Sun size={19} /> : <Moon size={19} />}
          </button>
          {token ? (
            <>
              <Link to="/my-profile" className="btn">
                <UserRound size={16} /> Profile
              </Link>
              <button className="desktop" aria-label="Sign out" onClick={logout}>
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <>
              <Link className="desktop" to="/login">
                Log in
              </Link>
              <Link to="/signup" className="btn desktop">
                Sign up
              </Link>
              <Link to="/login" className="btn mobile">
                Log in
              </Link>
            </>
          )}
          <button
            className="mobile"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="navigation"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  )
}
