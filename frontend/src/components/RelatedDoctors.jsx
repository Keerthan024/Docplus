import { useContext } from 'react'
import { AppContext } from '../context/store'
import DoctorGrid from './DoctorGrid'
import { useParams } from 'react-router-dom'
export default function RelatedDoctors() {
  const { doctors } = useContext(AppContext)
  const { docId } = useParams()
  const current = doctors.find((d) => d._id === docId)
  const similar = doctors
    .filter((d) => d._id !== docId && d.speciality === current?.speciality)
    .slice(0, 4)
  return similar.length ? (
    <section className="block-section">
      <h2>Similar doctors</h2>
      <DoctorGrid items={similar} />
    </section>
  ) : null
}
