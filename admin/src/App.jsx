import { useContext } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { AdminContext, DoctorContext } from './context/store'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import Login from './pages/Login'
import Overview from './pages/Overview'
import AddDoctor from './pages/Admin/AddDoctor'
import DoctorList from './pages/Admin/DoctorList'
import DoctorProfile from './pages/Doctor/DoctorProfile'

export default function App() {
  const { aToken } = useContext(AdminContext)
  const { dToken } = useContext(DoctorContext)
  const home = aToken ? '/admin-dashboard' : '/doctor-dashboard'
  return (
    <>
      <ToastContainer position="bottom-center" autoClose={3000} />
      {aToken || dToken ? (
        <>
          <Navbar />
          <div className="staff">
            <Sidebar />
            <main>
              <Routes>
                <Route path={home} element={<Overview key="dashboard" dashboard />} />
                <Route
                  path={aToken ? '/all-appointments' : '/doctor-appointments'}
                  element={<Overview key="appointments" />}
                />
                {aToken ? (
                  <>
                    <Route path="/add-doctor" element={<AddDoctor />} />
                    <Route path="/doctor-list" element={<DoctorList />} />
                  </>
                ) : (
                  <Route path="/doctor-profile" element={<DoctorProfile />} />
                )}
                <Route path="*" element={<Navigate replace to={home} />} />
              </Routes>
            </main>
          </div>
        </>
      ) : (
        <Login />
      )}
    </>
  )
}
