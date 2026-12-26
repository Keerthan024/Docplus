import { cancelFor, occupiedSlots } from '../services/appointments.js'
import { calendar } from '../services/schedule.js'
import doctorModel from '../models/doctorModel.js'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'
import appointmentModel from '../models/appointmentModel.js'

// API to change doctor availablity for Admin and Doctor Panel
const changeAvailablity = async (req, res) => {
  try {
    const { docId } = req.body

    const docData = await doctorModel.findById(docId)
    await doctorModel.findByIdAndUpdate(docId, {
      available: !docData.available,
    })
    res.json({ success: true, message: 'Availability changed' })
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

// API to get all doctors list for Frontend
const doctorList = async (req, res) => {
  try {
    const days = calendar()
    const [doctors, occupied] = await Promise.all([
      doctorModel.find({}).select('-password -email -slots_booked').lean(),
      occupiedSlots(days),
    ])
    for (const doctor of doctors) doctor.slots_booked = occupied.get(String(doctor._id)) || {}
    res.json({ success: true, doctors, days })
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

// API for doctor Login
const loginDoctor = async (req, res) => {
  try {
    const { email, password } = req.body
    const doctor = await doctorModel.findOne({ email })

    if (!doctor) {
      return res.json({ success: false, message: 'Invalid credentials' })
    }

    const isMatch = await bcrypt.compare(password, doctor.password)

    if (isMatch) {
      const token = jwt.sign({ id: doctor._id, role: 'doctor' }, process.env.JWT_SECRET, {
        expiresIn: '7d',
      })
      res.json({ success: true, token })
    } else {
      res.json({ success: false, message: 'Invalid credentials' })
    }
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

// API to get doctor appointments for doctor panel
const appointmentsDoctor = async (req, res) => {
  try {
    const { docId } = req.body
    const appointments = await appointmentModel.find({ docId })

    res.json({ success: true, appointments })
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

// API to mark appointment completed for doctor panel
const appointmentComplete = async (req, res) => {
  try {
    const { docId, appointmentId } = req.body

    const updated = await appointmentModel.findOneAndUpdate(
      { _id: appointmentId, docId, cancelled: false, isCompleted: false },
      { isCompleted: true },
    )
    res.json(
      updated
        ? { success: true, message: 'Appointment completed' }
        : { success: false, message: 'No active appointment found.' },
    )
  } catch {
    res.json({ success: false, message: 'Unable to complete appointment.' })
  }
}

const appointmentCancel = cancelFor('doctor')

// API to get dashboard data for doctor panel
const doctorDashboard = async (req, res) => {
  try {
    const { docId } = req.body

    const appointments = await appointmentModel.find({ docId })

    let earnings = 0

    appointments.map((item) => {
      if (!item.cancelled && (item.isCompleted || item.payment)) {
        earnings += item.amount
      }
    })

    let patients = []

    appointments.map((item) => {
      if (!patients.includes(item.userId)) {
        patients.push(item.userId)
      }
    })

    const dashData = {
      earnings,
      appointments: appointments.length,
      patients: patients.length,
      latestAppointments: appointments.sort((a, b) => b.date - a.date).slice(0, 5),
    }

    res.json({ success: true, dashData })
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

// API to get doctor profile for  Doctor Panel
const doctorProfile = async (req, res) => {
  try {
    const { docId } = req.body
    const profileData = await doctorModel.findById(docId).select('-password')

    res.json({ success: true, profileData })
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

// API to update doctor profile data from  Doctor Panel
const updateDoctorProfile = async (req, res) => {
  try {
    const { docId, fees, address, available, about } = req.body

    if (!Number.isFinite(Number(fees)) || Number(fees) <= 0)
      return res.json({ success: false, message: 'Enter a positive consultation fee.' })
    await doctorModel.findByIdAndUpdate(
      docId,
      { fees, address, available, about },
      { runValidators: true },
    )

    res.json({ success: true, message: 'Profile Updated' })
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}
export {
  changeAvailablity,
  doctorList,
  loginDoctor,
  appointmentsDoctor,
  appointmentComplete,
  appointmentCancel,
  doctorDashboard,
  doctorProfile,
  updateDoctorProfile,
}
