import { AppContext, backendUrl } from './store'
const currency = import.meta.env.VITE_CURRENCY || '₹'
function slotDateFormat(raw) {
  const [day, month, year] = raw.split('_')
  return new Date(year, month - 1, day).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}
function calculateAge(dob) {
  if (!dob || !/^\d{4}-\d\d-\d\d$/.test(dob)) return '—'
  const today = new Date().toLocaleDateString('sv-SE')
  if (dob > today) return '—'
  return Number(today.slice(0, 4)) - Number(dob.slice(0, 4)) - Number(today.slice(5) < dob.slice(5))
}
export default function AppContextProvider({ children }) {
  return (
    <AppContext.Provider value={{ backendUrl, currency, slotDateFormat, calculateAge }}>
      {children}
    </AppContext.Provider>
  )
}
