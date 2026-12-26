import jwt from 'jsonwebtoken'

export default function authAdmin(req, res, next) {
  try {
    const session = jwt.verify(req.headers.atoken, process.env.JWT_SECRET)
    if (session.role !== 'admin') throw Error()
  } catch {
    return res.json({ success: false, expired: true, message: 'Please sign in again.' })
  }
  next()
}
