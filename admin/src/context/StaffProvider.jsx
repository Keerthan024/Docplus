import { useCallback, useState } from 'react'
import { toast } from 'react-toastify'
import axios from 'axios'
import { AdminContext, DoctorContext, backendUrl } from './store'

export default function StaffProvider({ role, children }) {
  const admin = role === 'admin'
  const key = admin ? 'aToken' : 'dToken'
  const Context = admin ? AdminContext : DoctorContext
  const [token, setToken] = useState(() => localStorage.getItem(key) || '')
  const [appointments, setAppointments] = useState([])
  const [dashData, setDashData] = useState(null)
  const [profileData, setProfileData] = useState(null)
  const [doctors, setDoctors] = useState([])
  const [error, setError] = useState(false)

  const request = useCallback(
    async (endpoint, payload) => {
      try {
        const { data } = await axios({
          url: backendUrl + '/api/' + role + '/' + endpoint,
          method: payload ? 'post' : 'get',
          headers: { [key]: token },
          data: payload,
          timeout: 15000,
        })
        if (data.expired && localStorage.getItem(key) === token) {
          localStorage.removeItem(key)
          setToken('')
        }
        if (!data.success) throw Error(data.message || 'Request failed')
        if (payload) toast.success(data.message)
        setError(false)
        return data
      } catch (e) {
        toast.error(e.message)
        if (!payload) setError(true)
      }
    },
    [token, key, role],
  )

  const getDashData = useCallback(async () => {
    const result = await request('dashboard')
    if (result) setDashData(result.dashData)
  }, [request])
  const getAppointments = useCallback(async () => {
    const result = await request('appointments')
    if (result) setAppointments(result.appointments.sort((a, b) => b.date - a.date))
  }, [request])
  const getProfileData = useCallback(async () => {
    const result = await request('profile')
    if (result) setProfileData(result.profileData)
  }, [request])
  const getAllDoctors = useCallback(async () => {
    const result = await request('all-doctors')
    if (result) setDoctors(result.doctors)
  }, [request])
  async function changeAvailability(docId) {
    if (await request('change-availability', { docId })) await getAllDoctors()
  }
  function endSession() {
    localStorage.removeItem(key)
    setToken('')
    setDashData(null)
    setAppointments([])
    setProfileData(null)
    setDoctors([])
    setError(false)
  }
  const value = {
    error,
    appointments,
    dashData,
    getDashData,
    cancelAppointment: (appointmentId) => request('cancel-appointment', { appointmentId }),
    ...(admin
      ? {
          aToken: token,
          setAToken: (v) => (v ? setToken(v) : endSession()),
          getAllAppointments: getAppointments,
          doctors,
          getAllDoctors,
          changeAvailability,
        }
      : {
          dToken: token,
          setDToken: (v) => (v ? setToken(v) : endSession()),
          profileData,
          setProfileData,
          getProfileData,
          getAppointments,
          completeAppointment: (appointmentId) => request('complete-appointment', { appointmentId }),
        }),
  }
  return <Context.Provider value={value}>{children}</Context.Provider>
}
