import { useContext } from 'react'
import { AppContext } from '../context/store'
import DoctorGrid from './DoctorGrid'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
export default function TopDoctors() {
  const { doctors } = useContext(AppContext)
  return (
    <section className="wrap block-section">
      <div className="section-head">
        <h2>Meet our doctors</h2>
        <Link className="link" to="/doctors">
          View all doctors <ArrowRight size={18} />
        </Link>
      </div>
      <DoctorGrid
        items={[...doctors].sort((a, b) => Number(b.available) - Number(a.available)).slice(0, 4)}
      />
    </section>
  )
}
