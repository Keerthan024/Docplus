import { useContext, useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { AdminContext, DoctorContext, AppContext } from '../context/store'

export default function Overview({ dashboard }) {
  const admin = useContext(AdminContext)
  const doctor = useContext(DoctorContext)
  const { currency, slotDateFormat, calculateAge } = useContext(AppContext)
  const isAdmin = !!admin.aToken
  const { error, dashData, appointments, getDashData, cancelAppointment } = isAdmin ? admin : doctor
  const load = dashboard ? getDashData : isAdmin ? admin.getAllAppointments : doctor.getAppointments
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    load().finally(() => setLoading(false))
  }, [load])
  if (loading)
    return (
      <p className="p-6" role="status">
        Loading…
      </p>
    )
  if (error)
    return (
      <button className="text-primary" onClick={load}>
        Could not load appointments. Retry
      </button>
    )
  const stats = isAdmin
    ? ['doctors', 'patients', 'appointments']
    : ['earnings', 'patients', 'appointments']
  const status = (row) => (row.cancelled ? 'Cancelled' : row.isCompleted ? 'Completed' : 'Active')
  const rows = dashboard
    ? dashData?.latestAppointments || []
    : appointments.filter(
        (row) =>
          (filter === 'All' || filter === status(row)) &&
          [row.userData.name, row.docData.name, slotDateFormat(row.slotDate)]
            .join(' ')
            .toLowerCase()
            .includes(search.trim().toLowerCase()),
      )
  async function act(row, complete) {
    if (
      !window.confirm(
        (complete ? 'Complete' : 'Cancel') +
          ' the appointment for ' +
          row.userData.name +
          ' on ' +
          slotDateFormat(row.slotDate) +
          ' at ' +
          row.slotTime +
          '?',
      )
    )
      return
    setBusy(true)
    try {
      if (complete) await doctor.completeAppointment(row._id)
      else await cancelAppointment(row._id)
      await load()
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="p-5">
      <h1 className="text-3xl font-bold mb-6">
        {dashboard ? (isAdmin ? 'Admin dashboard' : 'Doctor dashboard') : 'Appointments'}
      </h1>
      {dashboard ? (
        <div className="grid sm:grid-cols-3 gap-4 mb-8">
          {stats.map((key) => (
            <section key={key} className="p-5 bg-white border rounded-2xl">
              <p className="text-slate-500 capitalize">{key}</p>
              <h2 className="text-3xl font-bold mt-1">
                {key === 'earnings' && currency}
                {dashData?.[key] ?? '—'}
              </h2>
            </section>
          ))}
        </div>
      ) : (
        <div className="flex flex-wrap gap-3 mb-5">
          <input
            type="search"
            aria-label="Search appointments"
            placeholder="Search by name or date"
            className="flex-1 min-w-0 p-3 rounded-xl border"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="rounded-xl border px-3 bg-white"
            aria-label="Status"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            {['All', 'Active', 'Completed', 'Cancelled'].map((label) => (
              <option key={label}>{label}</option>
            ))}
          </select>
        </div>
      )}
      <section className="rounded-2xl bg-white border overflow-hidden">
        <div className="flex justify-between gap-3 items-center p-5 border-b">
          <h2 className="text-lg font-bold">
            {dashboard ? 'Latest bookings' : rows.length + ' appointments'}
          </h2>
          {dashboard && (
            <Link
              className="text-primary font-semibold"
              to={isAdmin ? '/all-appointments' : '/doctor-appointments'}
            >
              View all
            </Link>
          )}
        </div>
        {!rows.length && <p className="p-6 text-slate-500">No appointments found.</p>}
        {rows.map((row) => (
          <article key={row._id} className="record">
            <div className="flex items-center gap-3">
              <img src={row.userData.image} alt="" />
              <div>
                <strong>{row.userData.name}</strong>
                <p>Age · {calculateAge(row.userData.dob)}</p>
              </div>
            </div>
            <div>
              <strong>
                {slotDateFormat(row.slotDate)} · {row.slotTime} IST
              </strong>
              <p>
                {[
                  isAdmin ? row.docData.name : null,
                  { 'in-person': 'Clinic visit', video: 'Video', phone: 'Phone' }[row.consultationType],
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>
            <div>
              <strong>
                {currency}
                {row.amount}
              </strong>
              <p>{row.payment ? 'Paid online' : 'No online payment'}</p>
            </div>
            {status(row) !== 'Active' ? (
              <span className={row.cancelled ? 'text-red-700' : 'text-green-700'}>{status(row)}</span>
            ) : (
              <div>
                {!isAdmin && (
                  <button className="text-green-700" disabled={busy} onClick={() => act(row, true)}>
                    Complete
                  </button>
                )}
                <button className="text-red-700" disabled={busy} onClick={() => act(row, false)}>
                  Cancel
                </button>
              </div>
            )}
          </article>
        ))}
      </section>
    </div>
  )
}
