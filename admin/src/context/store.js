import { createContext } from 'react'
export const AppContext = createContext()
export const AdminContext = createContext()
export const DoctorContext = createContext()
export const backendUrl = (
  import.meta.env.VITE_BACKEND_URL || (import.meta.env.DEV ? 'http://localhost:4000' : '')
).replace(/\/$/, '')
