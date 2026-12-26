import { Link } from 'react-router-dom'
export default function Brand() {
  return (
    <Link to="/" className="brand">
      <img src="/Doc.svg" alt="" width="37" height="37" />
      Doc<span>Plus</span>
    </Link>
  )
}
