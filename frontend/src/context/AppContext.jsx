import { useCallback, useEffect, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import axios from 'axios'
import { toast } from 'react-toastify'
import { AppContext } from './store'

const backendUrl = (
  import.meta.env.VITE_BACKEND_URL || (import.meta.env.DEV ? 'http://localhost:4000' : '')
).replace(/\/$/, '')

function AppContextProvider({ children }) {
  const [doctors, setDoctors] = useState([])
  const [days, setDays] = useState([])
  const [directory, setDirectory] = useState('loading')
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [userData, setUserData] = useState(null)
  const [profileError, setProfileError] = useState(false)
  const latest = useRef(0)
  const session = useRef(token)
  const login = useCallback((value) => {
    session.current = value
    if (value) localStorage.setItem('token', value)
    else localStorage.removeItem('token')
    setToken(value)
    setUserData(null)
    setProfileError(false)
  }, [])
  const getDoctorsData = useCallback(async () => {
    const request = ++latest.current
    setDirectory('loading')
    try {
      const { data } = await axios.get(backendUrl + '/api/doctor/list', { timeout: 15000 })
      if (request !== latest.current) return
      if (!data.success || !Array.isArray(data.doctors)) throw Error()
      setDoctors(data.doctors)
      setDays(data.days || [])
      setDirectory('ready')
    } catch {
      if (request === latest.current) setDirectory('error')
    }
  }, [])
  const loadUserProfileData = useCallback(async () => {
    if (!token) return
    setProfileError(false)
    try {
      const { data } = await axios.get(backendUrl + '/api/user/get-profile', {
        headers: { token },
        timeout: 15000,
      })
      if (session.current !== token) return
      if (
        data.expired ||
        /jwt|authorized|invalid token/i.test(data.message) ||
        (data.success && !data.userData)
      ) {
        login(null)
        toast.info('Please sign in again.')
      } else if (data.success) setUserData(data.userData)
      else setProfileError(true)
    } catch {
      if (session.current === token) setProfileError(true)
    }
  }, [token, login])
  useEffect(() => {
    getDoctorsData()
  }, [getDoctorsData])
  useEffect(() => {
    loadUserProfileData()
  }, [loadUserProfileData])
  return (
    <AppContext.Provider
      value={{
        backendUrl,
        doctors,
        days,
        directory,
        getDoctorsData,
        token,
        login,
        userData,
        profileError,
        loadUserProfileData,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}
AppContextProvider.propTypes = { children: PropTypes.node.isRequired }
export default AppContextProvider
