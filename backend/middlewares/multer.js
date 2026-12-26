import multer from 'multer'
import { v2 as cloudinary } from 'cloudinary'

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
}).single('image')
export function uploadPhoto(buffer) {
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ resource_type: 'image' }, (error, result) => {
        if (error) reject(error)
        else resolve(result.secure_url)
      })
      .end(buffer)
  })
}
export default function image(req, res, next) {
  upload(req, res, (error) => {
    if (error) return res.status(400).json({ success: false, message: 'Choose an image up to 5 MB.' })
    next()
  })
}
