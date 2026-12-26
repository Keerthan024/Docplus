import Appointment from '../models/appointmentModel.js'
import { normalizeTime } from './schedule.js'

// The appointment is the reservation. Cancelling it releases the unique index
// entry in the same write, including when staff cancel on behalf of a patient.
export function cancelFor(role) {
  return async (req, res) => {
    const { appointmentId, docId } = req.body
    const { userId } = req
    const owner = role === 'patient' ? { userId } : role === 'doctor' ? { docId } : {}
    try {
      const updated = await Appointment.findOneAndUpdate(
        { _id: appointmentId, ...owner, cancelled: false, isCompleted: false },
        { cancelled: true },
      )
      res.json(
        updated
          ? { success: true, message: 'Appointment cancelled' }
          : { success: false, message: 'No active appointment found.' },
      )
    } catch {
      res.json({ success: false, message: 'Could not cancel appointment.' })
    }
  }
}

export async function occupiedSlots(days) {
  const bookings = await Appointment.find({
    slotDate: { $in: days.map((day) => day.slotDate) },
    cancelled: { $ne: true },
  })
    .select('docId slotDate slotTime')
    .lean()
  const occupied = new Map()
  for (const { docId, slotDate, slotTime } of bookings) {
    if (!occupied.has(docId)) occupied.set(docId, {})
    const calendar = occupied.get(docId)
    calendar[slotDate] ??= []
    calendar[slotDate].push(normalizeTime(slotTime))
  }
  return occupied
}
