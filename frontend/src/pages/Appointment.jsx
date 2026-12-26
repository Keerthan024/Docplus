import { useContext, useState, useEffect } from 'react'
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom'
import { ArrowLeft, MapPin, Phone, Video } from 'lucide-react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { AppContext } from '../context/store'
import { dateLabel, timeLabel, slotInstant, types } from '../schedule'
import RelatedDoctors from '../components/RelatedDoctors'

export default function Appointment() {
  const { docId } = useParams()
  return <Visit key={docId} />
}
function Visit() {
  const { docId } = useParams()
  const { state, pathname } = useLocation()
  const navigate = useNavigate()
  const { doctors, days, directory, token, backendUrl, getDoctorsData, login } = useContext(AppContext)
  const doc = doctors.find((item) => item._id === docId)
  const [date, setDate] = useState(state?.date)
  const [time, setTime] = useState(state?.time)
  const [type, setType] = useState(state?.type || 'in-person')
  const [busy, setBusy] = useState(false)
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    getDoctorsData()
  }, [getDoctorsData])
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000)
    return () => clearInterval(timer)
  }, [])
  if (directory === 'loading' && !doc)
    return (
      <div className="wrap notice" role="status">
        Loading appointment times…
      </div>
    )
  if (directory === 'error' || !doc)
    return (
      <div className="wrap notice">
        <p>{directory === 'error' ? 'Unable to load this doctor.' : 'Doctor not found.'}</p>
        <button className="link" onClick={getDoctorsData}>
          Retry
        </button>
        <Link className="link" to="/doctors">
          All doctors
        </Link>
      </div>
    )
  const schedule = days.map(({ slotDate, times }) => ({
    slotDate,
    times: times.filter(
      (t) => !doc.slots_booked?.[slotDate]?.includes(t) && slotInstant(slotDate, t) >= now + 3600000,
    ),
  }))
  const day =
    schedule.find((d) => d.slotDate === date) || schedule.find((d) => d.times.length) || schedule[0]
  const selected = day?.slotDate === date && day?.times.includes(time)
  const address = [doc.address?.line1, doc.address?.line2].filter(Boolean).join(', ')
  const signin = () => navigate('/login', { state: { from: pathname, selection: { date, time, type } } })
  async function book() {
    if (!selected || busy) return
    if (!token) return signin()
    setBusy(true)
    try {
      const { data } = await axios.post(
        backendUrl + '/api/user/book-appointment',
        { docId, slotDate: date, slotTime: time, consultationType: type, expectedFee: doc.fees },
        { headers: { token } },
      )
      if (data.expired) {
        login(null)
        return signin()
      }
      if (data.success) {
        toast.success('Appointment booked')
        navigate('/my-appointments', { replace: true })
      } else {
        toast.error(data.message)
        setTime(null)
      }
      getDoctorsData()
    } catch {
      toast.error('Booking could not be confirmed. Check My appointments before trying again.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="page wrap">
      <Link className="link" to="/doctors">
        <ArrowLeft size={17} /> All doctors
      </Link>
      <div className="booking">
        <article className="panel stack">
          <img className="docimage" src={doc.image} alt="" />
          <h1>{doc.name}</h1>
          <strong>
            {doc.speciality} · {doc.degree}
          </strong>
          <p>{doc.experience} of experience</p>
          <p>{doc.about}</p>
          {address && <p>{address}</p>}
          <h3>₹{doc.fees} per consultation</h3>
        </article>
        {doc.available ? (
          <fieldset className="panel" disabled={busy}>
            <h2>Book an appointment</h2>
            <h3>Consultation type</h3>
            <div className="choices">
              {Object.entries(types).map(([key, label]) => (
                <button key={key} onClick={() => setType(key)} aria-pressed={type === key}>
                  {key === 'phone' ? <Phone /> : key === 'video' ? <Video /> : <MapPin />}
                  {label}
                </button>
              ))}
            </div>
            {type !== 'in-person' && (
              <small>
                Contact the clinic to arrange call details. DocPlus does not generate a meeting link.
              </small>
            )}
            <h3>Choose a date</h3>
            <div className="dates choices">
              {schedule.map((d) => (
                <button
                  key={d.slotDate}
                  aria-label={dateLabel(d.slotDate)}
                  disabled={!d.times.length}
                  aria-pressed={day?.slotDate === d.slotDate}
                  onClick={() => {
                    setDate(d.slotDate)
                    setTime(null)
                  }}
                >
                  {dateLabel(d.slotDate).split(',')[0].slice(0, 3)}
                  <b>{d.slotDate.split('_')[0]}</b>
                </button>
              ))}
            </div>
            <h3>{day ? dateLabel(day.slotDate) + ' · IST' : 'No times listed'}</h3>
            {day?.times.length ? (
              <div className="choices times">
                {day.times.map((t) => (
                  <button
                    key={t}
                    aria-pressed={selected && t === time}
                    onClick={() => {
                      setDate(day.slotDate)
                      setTime(t)
                    }}
                  >
                    {timeLabel(t)}
                  </button>
                ))}
              </div>
            ) : (
              <div className="notice">
                No times available.{' '}
                <button className="link" onClick={getDoctorsData}>
                  Refresh
                </button>
              </div>
            )}
            <div className="summary" aria-live="polite">
              {selected ? (
                <>
                  <strong>
                    {types[type]} · ₹{doc.fees}
                  </strong>
                  <p>
                    {dateLabel(date)} at {timeLabel(time)} IST
                  </p>
                </>
              ) : (
                <p>Select a time to continue.</p>
              )}
            </div>
            <button className="btn" disabled={!selected || busy || directory !== 'ready'} onClick={book}>
              {busy ? 'Booking…' : token ? 'Confirm booking' : 'Log in to book'}
            </button>
          </fieldset>
        ) : (
          <div className="notice">
            This doctor is currently unavailable.{' '}
            <Link className="link" to="/doctors">
              Find another doctor
            </Link>
          </div>
        )}
      </div>
      <RelatedDoctors />
    </div>
  )
}
