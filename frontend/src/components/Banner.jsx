import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
export default function Banner() {
  return (
    <section className="wrap banner">
      <div>
        <h2>Already booked a visit?</h2>
        <p>Check your appointment time, payment status or booking details.</p>
      </div>
      <Link className="btn" to="/my-appointments">
        My appointments <ArrowRight size={17} />
      </Link>
    </section>
  )
}
