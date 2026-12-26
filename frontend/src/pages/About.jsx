import { Link } from 'react-router-dom'
import photo from '../assets/about_image.png'
export default function About() {
  return (
    <div className="wrap page split">
      <article className="stack">
        <h1>About DocPlus</h1>
        <p>
          DocPlus brings the doctor directory, appointment calendar and payment history together so you
          can plan your next visit.
        </p>
        <h2>How booking works</h2>
        <ol className="stack">
          <li>Search by name or specialty and compare fees, qualifications and experience.</li>
          <li>Choose your consultation type and a time. Sign in to confirm the appointment.</li>
          <li>Open My appointments to check the details, pay online or cancel a booking.</li>
        </ol>
        <Link to="/doctors" className="btn">
          Find a doctor
        </Link>
      </article>
      <img src={photo} alt="Two doctors in a clinic" />
    </div>
  )
}
