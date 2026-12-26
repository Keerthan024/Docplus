import jwt from 'jsonwebtoken'

export default function authDoctor(req, res, next) {
  try {
    const session = jwt.verify(req.headers.dtoken, process.env.JWT_SECRET)
    if (session.role !== 'doctor') throw Error()
    req.body.docId = session.id
  } catch {
    return res.json({ success: false, expired: true, message: 'Please sign in again.' })
  }
  next()
}
