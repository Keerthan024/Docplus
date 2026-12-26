import { cancelFor } from '../services/appointments.js'
import { calendar, normalizeTime } from '../services/schedule.js'
import validator from 'validator'
import bcrypt from 'bcrypt'
import userModel from '../models/userModel.js'
import jwt from 'jsonwebtoken'
import { uploadPhoto } from '../middlewares/multer.js'
import razorpayUtils from 'razorpay/dist/utils/razorpay-utils.js'
import doctorModel from '../models/doctorModel.js'
import appointmentModel from '../models/appointmentModel.js'
import razorpay from 'razorpay'

// API to register user
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body

    // checking for all data to register user
    if (!name || !email || !password) {
      return res.json({ success: false, message: 'Missing Details' })
    }

    // validating email format
    if (!validator.isEmail(email)) {
      return res.json({
        success: false,
        message: 'Please enter a valid email',
      })
    }

    // validating strong password
    if (password.length < 8) {
      return res.json({
        success: false,
        message: 'Please enter a strong password',
      })
    }

    // hashing user password
    const salt = await bcrypt.genSalt(10) // the more no. round the more time it will take
    const hashedPassword = await bcrypt.hash(password, salt)

    const userData = {
      name,
      email,
      password: hashedPassword,
    }

    const newUser = new userModel(userData)
    const user = await newUser.save()
    const token = jwt.sign({ id: user._id, role: 'patient' }, process.env.JWT_SECRET, {
      expiresIn: '7d',
    })

    res.json({ success: true, token })
  } catch (error) {
    res.json({
      success: false,
      message:
        error.code === 11000
          ? 'Email already registered. Please log in.'
          : 'Request failed. Please try again.',
    })
  }
}

// API to login user
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body
    const user = await userModel.findOne({ email })

    if (!user) {
      return res.json({ success: false, message: 'User does not exist' })
    }

    const isMatch = await bcrypt.compare(password, user.password)

    if (isMatch) {
      const token = jwt.sign({ id: user._id, role: 'patient' }, process.env.JWT_SECRET, {
        expiresIn: '7d',
      })
      res.json({ success: true, token })
    } else {
      res.json({ success: false, message: 'Invalid credentials' })
    }
  } catch {
    res.json({ success: false, message: 'Request failed. Please try again.' })
  }
}

// API to get user profile data
const getProfile = async (req, res) => {
  try {
    const { userId } = req
    const userData = await userModel.findById(userId).select('-password')

    res.json({ success: true, userData })
  } catch {
    res.json({ success: false, message: 'Request failed. Please try again.' })
  }
}

// API to update user profile
const updateProfile = async (req, res) => {
  try {
    const { name, phone, address, dob, gender } = req.body
    const { userId } = req
    const imageFile = req.file

    if (!name || !phone || !dob || !gender) {
      return res.json({ success: false, message: 'Data Missing' })
    }

    const changes = { name, phone, address: JSON.parse(address), dob, gender }
    if (imageFile) {
      changes.image = await uploadPhoto(imageFile.buffer)
    }
    await userModel.findByIdAndUpdate(userId, changes)
    res.json({ success: true, message: 'Profile Updated' })
  } catch {
    res.json({ success: false, message: 'Request failed. Please try again.' })
  }
}

const bookAppointment = async (req, res) => {
  try {
    const { userId } = req
    const { slotDate, consultationType = 'in-person' } = req.body
    if (typeof req.body.docId !== 'string' || !validator.isMongoId(req.body.docId))
      return res.json({ success: false, message: 'Choose a doctor.' })
    const docId = req.body.docId.toLowerCase()
    const slotTime = normalizeTime(req.body.slotTime)
    const day = calendar().find((d) => d.slotDate === slotDate)
    if (!day?.times.includes(slotTime) || !['video', 'phone', 'in-person'].includes(consultationType)) {
      return res.json({ success: false, message: 'Choose a valid upcoming slot and visit type.' })
    }
    const [docData, userData, legacy] = await Promise.all([
      doctorModel.findById(docId).select('-password -slots_booked -email').lean(),
      userModel.findById(userId).select('-password').lean(),
      appointmentModel
        .find({ docId, slotDate, cancelled: { $ne: true }, reservationKey: { $exists: false } })
        .select('slotTime')
        .lean(),
    ])
    if (!docData?.available || !userData)
      return res.json({ success: false, message: 'This appointment is unavailable.' })
    if (legacy.some((row) => normalizeTime(row.slotTime) === slotTime))
      return res.json({ success: false, message: 'This time is already booked.' })
    if (req.body.expectedFee !== undefined && req.body.expectedFee !== docData.fees)
      return res.json({ success: false, message: 'The fee has changed. Please review the new fee.' })
    await appointmentModel.init()
    await appointmentModel.create({
      userId,
      docId,
      userData,
      docData,
      amount: docData.fees,
      slotDate,
      slotTime,
      consultationType,
      date: Date.now(),
      reservationKey: [docId, slotDate, slotTime].join('/'),
    })
    res.json({ success: true, message: 'Appointment booked' })
  } catch (error) {
    res.json({
      success: false,
      message:
        error.code === 11000
          ? 'This time was just booked. Choose another slot.'
          : 'Unable to book this appointment.',
    })
  }
}

// API to get user appointments for frontend my-appointments page
const listAppointment = async (req, res) => {
  try {
    const { userId } = req
    const appointments = await appointmentModel.find({ userId }).select('-userData -reservationKey')

    res.json({ success: true, appointments })
  } catch {
    res.json({ success: false, message: 'Request failed. Please try again.' })
  }
}

const cancelAppointment = cancelFor('patient')

// API to make payment of appointment using razorpay
const paymentRazorpay = async (req, res) => {
  try {
    const { appointmentId } = req.body
    const appointmentData = await appointmentModel.findOne({
      _id: appointmentId,
      userId: req.userId,
      payment: false,
      isCompleted: false,
    })

    if (!appointmentData || appointmentData.cancelled) {
      return res.json({
        success: false,
        message: 'Appointment Cancelled or not found',
      })
    }

    // creating options for razorpay payment
    const options = {
      amount: Math.round(appointmentData.amount * 100),
      currency: process.env.CURRENCY || 'INR',
      receipt: appointmentId,
    }

    // creation of an order
    if (!razorpayInstance)
      return res.json({ success: false, message: 'Online payment is not configured.' })
    const order = await razorpayInstance.orders.create(options)

    res.json({ success: true, order })
  } catch {
    res.json({ success: false, message: 'Request failed. Please try again.' })
  }
}

// API to verify payment of razorpay
const verifyRazorpay = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body
    if (!razorpayInstance || typeof razorpay_order_id !== 'string')
      return res.json({ success: false, message: 'Payment unavailable.' })
    const valid = razorpayUtils.validatePaymentVerification(
      { order_id: razorpay_order_id, payment_id: razorpay_payment_id },
      razorpay_signature,
      process.env.RAZORPAY_KEY_SECRET,
    )
    if (!valid) return res.json({ success: false, message: 'Payment could not be verified.' })
    const orderInfo = await razorpayInstance.orders.fetch(razorpay_order_id)

    if (orderInfo.status === 'paid' && orderInfo.currency === (process.env.CURRENCY || 'INR')) {
      const paid = await appointmentModel.findOneAndUpdate(
        {
          _id: orderInfo.receipt,
          userId: req.userId,
          amount: orderInfo.amount / 100,
          cancelled: false,
        },
        {
          payment: true,
        },
      )
      if (!paid)
        return res.json({ success: false, message: 'Please contact support to confirm your payment.' })
      res.json({ success: true, message: 'Payment Successful' })
    } else {
      res.json({ success: false, message: 'Payment Failed' })
    }
  } catch {
    res.json({ success: false, message: 'Request failed. Please try again.' })
  }
}

// Gateway Initialize
const razorpayInstance =
  process.env.RAZORPAY_KEY_ID &&
  process.env.RAZORPAY_KEY_SECRET &&
  new razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  })

export {
  registerUser,
  loginUser,
  getProfile,
  updateProfile,
  bookAppointment,
  listAppointment,
  cancelAppointment,
  paymentRazorpay,
  verifyRazorpay,
}
