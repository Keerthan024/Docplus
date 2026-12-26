import mongoose from 'mongoose'

// Concurrent requests on a cold function share the same connection attempt.
// Clear the promise on failure so a resumed cluster can be reached on retry.
let connecting
export default async function connectDB() {
  if (mongoose.connection.readyState === 1) return
  if (!connecting) {
    connecting = mongoose
      .connect(process.env.MONGODB_URI, { dbName: 'Doc+', serverSelectionTimeoutMS: 8000 })
      .finally(() => {
        connecting = undefined
      })
  }
  await connecting
}

export async function requireDatabase(req, res, next) {
  try {
    await connectDB()
  } catch (error) {
    console.error('Database connection unavailable', error.code || error.name)
    return res.status(503).set({ 'Retry-After': '10', 'Cache-Control': 'no-store' }).json({
      success: false,
      message: 'Service temporarily unavailable. Please try again shortly.',
    })
  }
  next()
}
