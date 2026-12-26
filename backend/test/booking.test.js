import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import express from 'express'
import mongoose from 'mongoose'
import bcrypt from 'bcrypt'
import doctors from '../routes/doctorRoute.js'
import patients from '../routes/userRoute.js'
import admins from '../routes/adminRoute.js'
import Doctor from '../models/doctorModel.js'
import Appointment from '../models/appointmentModel.js'

const port = process.env.TEST_MONGO_PORT
test('booking, cancellation and role boundaries against local MongoDB', { skip: !port }, async (t) => {
  assert.match(port, /^\d+$/)
  const dbName = 'docplus_test_' + randomUUID()
  await mongoose.connect('mongodb://127.0.0.1:' + port, { dbName })
  t.after(async () => {
    if (mongoose.connection.name === dbName) await mongoose.connection.dropDatabase()
    await mongoose.disconnect()
  })
  const password = randomUUID()
  process.env.JWT_SECRET = randomUUID()
  process.env.ADMIN_EMAIL = 'admin@example.test'
  process.env.ADMIN_PASSWORD = password
  const app = express()
  app.use(express.json())
  app.use('/doctor', doctors)
  app.use('/user', patients)
  app.use('/admin', admins)
  const server = app.listen(0, '127.0.0.1')
  await new Promise((resolve) => server.once('listening', resolve))
  t.after(() => server.close())
  async function api(path, body, headers = {}) {
    const response = await fetch('http://127.0.0.1:' + server.address().port + '/' + path, {
      method: body ? 'POST' : 'GET',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body),
    })
    return response.json()
  }
  const doc = await Doctor.create({
    name: 'Demo Doctor',
    email: 'doctor@example.test',
    image: 'demo',
    password: await bcrypt.hash(password, 4),
    speciality: 'Neurologist',
    degree: 'MBBS',
    experience: '4 Years',
    about: 'Test',
    fees: 500,
    address: { line1: 'Test' },
    date: Date.now(),
  })
  const { token } = await api('user/register', { name: 'Test', email: 'test@example.test', password })
  const { token: dToken } = await api('doctor/login', { email: doc.email, password })
  const { token: aToken } = await api('admin/login', { email: process.env.ADMIN_EMAIL, password })
  assert.ok(token && dToken && aToken)
  assert.equal((await api('doctor/dashboard', undefined, { dToken: token })).success, false)
  const list = () => api('doctor/list')
  const { days } = await list()
  const slotDate = days[2].slotDate
  const booking = {
    docId: doc.id,
    slotDate,
    slotTime: '13:30',
    consultationType: 'phone',
    expectedFee: 500,
  }
  const book = (overrides = {}) => api('user/book-appointment', { ...booking, ...overrides }, { token })
  const rows = async () => (await api('user/appointments', undefined, { token })).appointments
  const occupied = async () => (await list()).doctors[0].slots_booked[slotDate] || []
  assert.equal((await book({ slotDate: '1_1_2000' })).success, false)
  assert.equal((await book({ expectedFee: 400 })).success, false)
  assert.equal((await book({ slotTime: '22:00' })).success, false)
  const attempts = await Promise.all([book(), book({ slotTime: '01:30 PM' }), book(), book()])
  assert.equal(attempts.filter((a) => a.success).length, 1)
  assert.deepEqual(await occupied(), ['13:30'])
  const [row] = await rows()
  assert.equal(row.consultationType, 'phone')
  assert.equal(row.amount, 500)
  assert.equal(row.userData, undefined)
  assert.equal(row.reservationKey, undefined)
  const id = { appointmentId: row._id }
  assert.equal((await api('doctor/cancel-appointment', id, { dToken })).success, true)
  assert.deepEqual(await occupied(), [])
  assert.equal((await book()).success, true)
  assert.equal((await api('user/cancel-appointment', id, { token })).success, false)
  assert.deepEqual(await occupied(), ['13:30'])
  const next = (await rows()).find((r) => !r.cancelled)
  assert.equal(
    (await api('admin/cancel-appointment', { appointmentId: next._id }, { aToken })).success,
    true,
  )
  assert.deepEqual(await occupied(), [])
  assert.equal((await book()).success, true)
  const active = (await rows()).find((r) => !r.cancelled)
  assert.equal(
    (await api('user/cancel-appointment', { appointmentId: active._id }, { token })).success,
    true,
  )
  await Appointment.create({
    userId: row.userId,
    docId: doc.id,
    slotDate,
    slotTime: '01:30 pm',
    date: Date.now(),
    amount: 500,
    userData: { name: 'Test' },
    docData: row.docData,
  })
  assert.equal((await book()).success, false)
  assert.deepEqual(await occupied(), ['13:30'])
  assert.equal((await book({ slotTime: '14:00' })).success, true)
  const last = (await rows()).find((r) => r.slotTime === '14:00')
  assert.equal(
    (await api('doctor/complete-appointment', { appointmentId: last._id }, { dToken })).success,
    true,
  )
  assert.equal(
    (await api('user/cancel-appointment', { appointmentId: last._id }, { token })).success,
    false,
  )
})
