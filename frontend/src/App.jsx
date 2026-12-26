import { useContext } from 'react'
import { Link, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { AppContext } from './context/store'
import Footer from './components/Footer'
import Navbar from './components/Navbar'
import About from './pages/About'
import Appointment from './pages/Appointment'
import Contact from './pages/Contact'
import Doctors from './pages/Doctors'
import Home from './pages/Home'
import Login from './pages/Login'
import MyAppointments from './pages/MyAppointments'
import MyProfile from './pages/MyProfile'
import ScrollToTop from './components/ScrollToTop'
import Chatbot from './components/Chatbot'

function PatientRoutes() {
  const { token } = useContext(AppContext)
  const { pathname } = useLocation()
  return token ? <Outlet /> : <Navigate replace to="/login" state={{ from: pathname }} />
}
export default function App() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <ToastContainer position="bottom-center" autoClose={3500} />
      <ScrollToTop />
      <Navbar />
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/doctors/:speciality?" element={<Doctors />} />
          <Route path="/search" element={<Doctors />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Login />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/appointment/:docId" element={<Appointment />} />
          <Route element={<PatientRoutes />}>
            <Route path="/my-appointments" element={<MyAppointments />} />
            <Route path="/my-profile" element={<MyProfile />} />
          </Route>
          <Route
            path="*"
            element={
              <div className="page wrap">
                <h1>Page not found</h1>
                <Link className="link" to="/">
                  Back to home
                </Link>
              </div>
            }
          />
        </Routes>
      </main>
      <Footer />
      {import.meta.env.PROD && <Chatbot />}
    </>
  )
}
