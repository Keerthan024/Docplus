import { Link } from 'react-router-dom'
import Brand from './Brand'
export default function Footer() {
  return (
    <footer>
      <div className="wrap">
        <Brand />
        <Link to="/doctors">Find doctors</Link>
        <Link to="/my-appointments">My appointments</Link>
        <Link to="/about">About us</Link>
        <Link to="/contact">Contact</Link>
        <small>© {new Date().getFullYear()} DocPlus</small>
      </div>
    </footer>
  )
}
