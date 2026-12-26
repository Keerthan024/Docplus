import { useContext } from 'react'
import { NavLink } from 'react-router-dom'
import { FiHome, FiCalendar, FiUserPlus, FiUsers, FiUser } from 'react-icons/fi'
import { AdminContext } from '../context/store'
export default function Sidebar() {
  const { aToken } = useContext(AdminContext)
  return (
    <nav>
      <NavLink to={aToken ? '/admin-dashboard' : '/doctor-dashboard'}>
        <FiHome />
        Dashboard
      </NavLink>
      <NavLink to={aToken ? '/all-appointments' : '/doctor-appointments'}>
        <FiCalendar />
        Appointments
      </NavLink>
      {aToken ? (
        <>
          <NavLink to="/doctor-list">
            <FiUsers />
            Doctors
          </NavLink>
          <NavLink to="/add-doctor">
            <FiUserPlus />
            Add doctor
          </NavLink>
        </>
      ) : (
        <NavLink to="/doctor-profile">
          <FiUser />
          Profile
        </NavLink>
      )}
    </nav>
  )
}
