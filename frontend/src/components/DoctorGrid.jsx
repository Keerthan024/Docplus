import { useContext } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, RefreshCw } from 'lucide-react'
import PropTypes from 'prop-types'
import { AppContext } from '../context/store'
export default function DoctorGrid({ items }) {
  const { directory, getDoctorsData } = useContext(AppContext)
  if (directory === 'loading')
    return (
      <p className="notice" role="status">
        Loading doctors…
      </p>
    )
  if (directory === 'error')
    return (
      <div className="notice" role="alert">
        We couldn’t load the doctor list.{' '}
        <button className="link" onClick={getDoctorsData}>
          <RefreshCw size={16} />
          Try again
        </button>
      </div>
    )
  if (!items.length)
    return (
      <p className="notice" role="status">
        No doctors found. Try a different search or specialty.
      </p>
    )
  return (
    <div className="doctors">
      {items.map((doc) => (
        <Link className="doctor" to={'/appointment/' + doc._id} key={doc._id}>
          <div className="photo">
            <img loading="lazy" alt="" src={doc.image} />
            <span className={doc.available ? 'available' : ''}>
              {doc.available ? 'Available' : 'Unavailable'}
            </span>
          </div>
          <div className="details">
            <h3>{doc.name}</h3>
            <p>
              {doc.speciality} · {doc.experience}
            </p>
            <div>
              ₹{doc.fees} <small>consultation</small>
              <ArrowUpRight size={20} />
            </div>
          </div>
        </Link>
      ))}
    </div>
  )
}
DoctorGrid.propTypes = { items: PropTypes.array.isRequired }
