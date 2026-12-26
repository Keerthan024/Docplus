export const types = {
  'in-person': 'Clinic visit',
  video: 'Video consultation',
  phone: 'Phone consultation',
}

export function slotInstant(date, time) {
  const [day, month, year] = date.split('_').map(Number)
  const match = /^(\d{1,2}):(\d\d)\s*(am|pm)?$/i.exec(time.trim())
  if (!match) return NaN
  const hour = match[3]
    ? (Number(match[1]) % 12) + (match[3].toLowerCase() === 'pm' ? 12 : 0)
    : Number(match[1])
  return Date.UTC(year, month - 1, day, hour, Number(match[2]) - 330)
}
export function dateLabel(date) {
  return new Date(slotInstant(date, '12:00')).toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}
export function timeLabel(time) {
  const instant = slotInstant('1_1_2000', time)
  return Number.isFinite(instant)
    ? new Date(instant).toLocaleTimeString('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      })
    : time
}
