import { Link, useNavigate } from 'react-router-dom'
import { Search, CalendarCheck, HeartPulse, ChevronRight } from 'lucide-react'
import physician from '../assets/physician.webp'
export default function Header() {
  const navigate = useNavigate()
  function submit(e) {
    e.preventDefault()
    const query = e.currentTarget.elements.q.value.trim()
    navigate(query ? '/doctors?q=' + encodeURIComponent(query) : '/doctors')
  }
  return (
    <section className="hero">
      <div className="wrap">
        <div className="intro">
          <h1>
            Your health,
            <br />
            <span>in good hands.</span>
          </h1>
          <p>Find a doctor, compare consultation fees and book an appointment in minutes.</p>
          <form role="search" onSubmit={submit} className="finder">
            <Search size={22} />
            <input
              type="search"
              aria-label="Doctor or specialty"
              name="q"
              placeholder="Doctor name or specialty"
            />
            <button className="btn">Search</button>
          </form>
          <div className="popular">
            <strong>Popular</strong>
            {['General physician', 'Dermatologist', 'Neurologist'].map((s) => (
              <Link key={s} to={'/doctors/' + s}>
                {s}
              </Link>
            ))}
          </div>
        </div>
        <div className="portrait">
          <div className="halo" />
          <i className="plus first" />
          <i className="plus second" />
          <img src={physician} alt="" />
          <span className="pulse">
            <HeartPulse size={31} />
          </span>
          <Link className="schedule" to="/my-appointments">
            <span>
              <CalendarCheck size={24} />
            </span>
            <div>
              My appointments<small>View your schedule</small>
            </div>
            <ChevronRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  )
}
