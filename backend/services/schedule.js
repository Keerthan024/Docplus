// All clinics use IST. UTC accessors keep the calendar independent of the server timezone.
const minute = 60000
const offset = 330 * minute
export function calendar(now = Date.now()) {
  const today = new Date(now + offset)
  today.setUTCHours(0, 0, 0, 0)
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today.valueOf() + index * 86400000)
    const slotDate = [date.getUTCDate(), date.getUTCMonth() + 1, date.getUTCFullYear()].join('_')
    const times = []
    for (let t = 600; t < 1260; t += 30) {
      if (date.valueOf() - offset + t * minute >= now + 60 * minute) {
        times.push(Math.floor(t / 60) + ':' + (t % 60 ? '30' : '00'))
      }
    }
    return { slotDate, times }
  })
}

// Read the locale-specific times written by earlier versions of the patient app.
export function normalizeTime(raw) {
  if (typeof raw !== 'string') return null
  const parts = /^(\d{1,2}):(00|30)\s*(am|pm)?$/i.exec(raw.trim())
  if (!parts) return null
  let hour = Number(parts[1])
  if (parts[3]) {
    if (hour < 1 || hour > 12) return null
    hour = (hour % 12) + (parts[3].toLowerCase() === 'pm' ? 12 : 0)
  }
  if (hour > 23) return null
  return String(hour).padStart(2, '0') + ':' + parts[2]
}
