import { Link } from 'react-router-dom'
import { Stethoscope, Brain, Baby, ArrowRight } from 'lucide-react'
import { specialties } from '../specialties'
const icons = [
  <Stethoscope key="general" />,
  <svg key="gyn" viewBox="0 0 32 32">
    <path d="M12 8c-3-3-9-4-10 1s2 7 5 6m13-7c3-3 9-4 10 1s-2 7-5 6M14 26v-4c0-3-6-6-5-11 1-4 13-4 14 0 1 5-5 8-5 11v4M14 13h4" />
    <ellipse cx="7" cy="16" rx="2.5" ry="2" />
    <ellipse cx="25" cy="16" rx="2.5" ry="2" />
  </svg>,
  <svg key="skin" viewBox="0 0 32 32">
    <path d="M3 15c5-5 9 5 15 0s8 2 11 0v11H3zM3 21c6-5 10 4 15 0s8 2 11 0M11 18Q12 9 6 5M11 18Q15 10 6 5M23 3l1.4 3.6L28 8l-3.6 1.4L23 13l-1.4-3.6L18 8l3.6-1.4z" />
  </svg>,
  <Baby key="child" />,
  <Brain key="brain" />,
  <svg key="stomach" viewBox="0 0 32 32">
    <path d="M12 2v5c0 5 6 5 3 11-1.5 3-7-1-10 3-2 2-2 5-2 8h5c0-7 3-4 7-3 6 2 14-3 14-11 0-7-7-10-11-6-2 0-1-5-1-7" />
  </svg>,
]
export default function SpecialityMenu() {
  return (
    <section className="wrap block-section">
      <div className="section-head">
        <h2>Browse by specialty</h2>
        <Link className="link" to="/doctors">
          View all doctors <ArrowRight size={18} />
        </Link>
      </div>
      <div className="specialties">
        {specialties.map(([value, label], i) => (
          <Link key={value} to={'/doctors/' + value}>
            <span>{icons[i]}</span>
            {label}
          </Link>
        ))}
      </div>
    </section>
  )
}
