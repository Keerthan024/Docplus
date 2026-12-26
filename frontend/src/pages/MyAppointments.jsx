import { useContext, useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { toast } from 'react-toastify'
import { AppContext } from '../context/store'
import { dateLabel, timeLabel, slotInstant, types } from '../schedule'
import { loadCheckout } from '../checkout'

function status(row) {
  if (row.cancelled) return 'Cancelled'
  if (row.isCompleted) return 'Completed'
  return slotInstant(row.slotDate, row.slotTime) < Date.now() ? 'Past' : 'Upcoming'
}
export default function MyAppointments() {
  const { token, backendUrl, getDoctorsData, login } = useContext(AppContext)
  const [rows, setRows] = useState(null)
  const [filter, setFilter] = useState('All')
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [cancelId, setCancelId] = useState('')
  const url = backendUrl + '/api/user/'
  const load = useCallback(async () => {
    setFailed(false)
    try {
      const { data } = await axios.get(url + 'appointments', { headers: { token }, timeout: 15000 })
      if (data.expired) return login(null)
      if (!data.success) throw Error()
      setRows(data.appointments.sort((a, b) => b.date - a.date))
    } catch {
      setFailed(true)
    }
  }, [token, url, login])
  useEffect(() => {
    load()
  }, [load])
  async function post(endpoint, payload) {
    const { data } = await axios.post(url + endpoint, payload, { headers: { token } })
    if (data.expired) login(null)
    if (!data.success) throw Error(data.message || 'Please try again.')
    return data
  }
  async function cancel() {
    setBusy(true)
    try {
      await post('cancel-appointment', { appointmentId: cancelId })
      toast.success('Appointment cancelled')
      getDoctorsData()
    } catch (e) {
      toast.error(e.message)
    } finally {
      setBusy(false)
      setCancelId('')
      load()
    }
  }
  async function pay(row) {
    setBusy(true)
    try {
      const key = import.meta.env.VITE_RAZORPAY_KEY_ID
      if (!key) throw Error('Online payment is unavailable.')
      await loadCheckout()
      const { order } = await post('payment-razorpay', { appointmentId: row._id })
      new window.Razorpay({
        key,
        order_id: order.id,
        amount: order.amount,
        currency: order.currency,
        name: 'DocPlus',
        description: row.docData.name,
        modal: { ondismiss: () => setBusy(false) },
        handler: async (response) => {
          try {
            await post('verifyRazorpay', response)
            toast.success('Payment confirmed')
          } catch {
            toast.error('Payment not confirmed. Contact support before paying again.')
          } finally {
            setBusy(false)
            load()
          }
        },
      }).open()
    } catch (e) {
      toast.error(e.message)
      setBusy(false)
    }
  }
  const visible = rows?.filter((r) => filter === 'All' || status(r) === filter)
  return (
    <div className="page wrap">
      <h1>My appointments</h1>
      <div className="choices">
        {['All', 'Upcoming', 'Completed', 'Cancelled', 'Past'].map((s) => (
          <button
            aria-pressed={filter === s}
            onClick={() => {
              setFilter(s)
              setCancelId('')
            }}
            key={s}
          >
            {s}
          </button>
        ))}
      </div>
      {failed ? (
        <div className="notice">
          Could not load appointments.{' '}
          <button className="link" onClick={load}>
            Retry
          </button>
        </div>
      ) : !rows ? (
        <p>Loading appointments…</p>
      ) : !visible.length ? (
        <div className="notice">
          No appointments here.{' '}
          <Link to="/doctors" className="link">
            Find a doctor
          </Link>
        </div>
      ) : (
        visible.map((row) => (
          <article key={row._id} className="visit panel">
            <img src={row.docData.image} alt="" />
            <div>
              <small>
                {status(row)} · {types[row.consultationType] || 'Appointment'}
              </small>
              <h3>{row.docData.name}</h3>
              <p>
                {dateLabel(row.slotDate)} · {timeLabel(row.slotTime)} IST
              </p>
              {row.consultationType === 'in-person' && (
                <p>
                  {[row.docData.address?.line1, row.docData.address?.line2].filter(Boolean).join(', ')}
                </p>
              )}
              <p>
                ₹{row.amount}
                {row.payment ? ' · Paid' : ''}
              </p>
            </div>
            <div className="stack">
              {status(row) === 'Upcoming' ? (
                cancelId === row._id ? (
                  <>
                    <strong>Cancel this appointment?</strong>
                    <button className="danger" disabled={busy} onClick={cancel}>
                      Yes, cancel
                    </button>
                    <button className="link" disabled={busy} onClick={() => setCancelId('')}>
                      Keep appointment
                    </button>
                  </>
                ) : (
                  <>
                    {!row.payment && import.meta.env.VITE_RAZORPAY_KEY_ID && (
                      <button className="btn" disabled={busy} onClick={() => pay(row)}>
                        Pay online
                      </button>
                    )}
                    <button
                      disabled={busy}
                      className="outline-btn danger"
                      onClick={() => setCancelId(row._id)}
                    >
                      Cancel appointment
                    </button>
                  </>
                )
              ) : (
                <Link className="link" to={'/appointment/' + row.docId}>
                  Book again
                </Link>
              )}
            </div>
          </article>
        ))
      )}
    </div>
  )
}
