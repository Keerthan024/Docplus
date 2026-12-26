import { useContext } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiLogOut } from 'react-icons/fi'
import { AdminContext, DoctorContext } from '../context/store'
import Brand from './Brand'
export default function Navbar() {
  const { aToken, setAToken } = useContext(AdminContext)
  const { setDToken } = useContext(DoctorContext)
  const navigate = useNavigate()
  function logout() {
    localStorage.removeItem('aToken')
    localStorage.removeItem('dToken')
    setAToken('')
    setDToken('')
    navigate('/', { replace: true })
  }
  return (
    <header className="bg-white border-b">
      <div className="max-w-[1500px] mx-auto flex items-center justify-between px-5 py-4">
        <Link className="flex items-center gap-4" to="/">
          <Brand />
          <span className="hidden sm:block rounded-full bg-blue-50 text-primary font-semibold py-1 px-3 text-sm">
            {aToken ? 'Admin' : 'Doctor'} portal
          </span>
        </Link>
        <button
          className="flex items-center gap-2 font-semibold text-sm text-slate-600 hover:text-primary"
          onClick={logout}
        >
          <FiLogOut />
          Sign out
        </button>
      </div>
    </header>
  )
}
