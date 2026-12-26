import { useContext } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import { AppContext } from '../context/store'
import DoctorGrid from '../components/DoctorGrid'
import { specialties, matchesSpecialty } from '../specialties'

export default function Doctors() {
  const { doctors, directory } = useContext(AppContext)
  const { speciality } = useParams()
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const selected = speciality ? [speciality] : params.getAll('specialty')
  const query = params.get('q') || ''
  const available = params.has('available')
  const choices = [
    ...new Set([...specialties.map(([name]) => name), ...doctors.map((d) => d.speciality), ...selected]),
  ]
  function change(key, value) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    next.delete('page')
    setParams(next, { replace: true })
  }
  function toggle(value) {
    const next = new URLSearchParams(params)
    next.delete('specialty')
    next.delete('page')
    const values = selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value]
    values.forEach((v) => next.append('specialty', v))
    navigate('/doctors?' + next)
  }
  const q = query.trim().toLowerCase()
  const results = doctors.filter(
    (d) =>
      (!selected.length || selected.includes(d.speciality)) &&
      (!available || d.available) &&
      (d.name.toLowerCase().includes(q) || matchesSpecialty(d.speciality, q)),
  )
  if (params.get('sort') === 'fees') results.sort((a, b) => a.fees - b.fees)
  const pages = Math.ceil(results.length / 12)
  const page = Math.max(1, Math.min(pages, parseInt(params.get('page')) || 1))
  function go(n) {
    change('page', n)
    window.scrollTo(0, 0)
  }
  return (
    <div className="wrap page">
      <h1>Find a doctor</h1>
      <div className="filters">
        <label className="finder">
          <Search size={20} />
          <input
            type="search"
            aria-label="Doctor or specialty"
            placeholder="Doctor name or specialty"
            value={query}
            onChange={(e) => change('q', e.target.value)}
          />
        </label>
        <select
          aria-label="Sort doctors"
          value={params.get('sort') || ''}
          onChange={(e) => change('sort', e.target.value)}
        >
          <option value="">Default order</option>
          <option value="fees">Lowest fee first</option>
        </select>
        <label>
          <input type="checkbox" checked={available} onChange={() => change('available', !available)} />{' '}
          Available only
        </label>
      </div>
      <div className="choices">
        {choices.map((name) => (
          <button key={name} aria-pressed={selected.includes(name)} onClick={() => toggle(name)}>
            {name}
          </button>
        ))}
        <Link className="link" to="/doctors">
          Reset filters
        </Link>
      </div>
      {directory === 'ready' && (
        <p className="count" role="status">
          {results.length} {results.length === 1 ? 'doctor' : 'doctors'} found
        </p>
      )}
      <DoctorGrid items={results.slice((page - 1) * 12, page * 12)} />
      {pages > 1 && (
        <div className="pager">
          <button disabled={page === 1} onClick={() => go(page - 1)}>
            Previous
          </button>
          {page} of {pages}
          <button disabled={page === pages} onClick={() => go(page + 1)}>
            Next
          </button>
        </div>
      )}
    </div>
  )
}
