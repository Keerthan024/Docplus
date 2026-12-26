import jwt from 'jsonwebtoken'

export default function authUser(req, res, next) {
  try {
    const session = jwt.verify(req.headers.token, process.env.JWT_SECRET)
    if (session.role !== 'patient') throw Error()
    req.userId = session.id
  } catch {
    return res.json({ success: false, expired: true, message: 'Please sign in again.' })
  }
  next()
}
