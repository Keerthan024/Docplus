import { Mail, Phone, MessageCircle } from 'lucide-react'
import photo from '../assets/contact_image.png'
export default function Contact() {
  function compose(e) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    window.location.href =
      'mailto:support@docplus.com?subject=' +
      encodeURIComponent(form.get('subject')) +
      '&body=' +
      encodeURIComponent(form.get('message'))
  }
  return (
    <div className="wrap page split">
      <article className="stack">
        <h1>Contact us</h1>
        <p>
          For help with your account or an appointment, reach our support team Monday to Friday, 9 am to
          6 pm IST.
        </p>
        <a className="link" href="tel:+919678451230">
          <Phone size={18} /> +91 96784 51230
        </a>
        <a className="link" href="mailto:support@docplus.com">
          <Mail size={18} /> support@docplus.com
        </a>
        <a className="link" href="https://wa.me/919678451230">
          <MessageCircle size={18} /> WhatsApp
        </a>
        <form className="stack" onSubmit={compose}>
          <label>
            Subject
            <input name="subject" required maxLength={100} />
          </label>
          <label>
            Message
            <textarea name="message" required maxLength={800} rows={3} />
          </label>
          <small>Leave out personal medical details. Review and send the draft in your email app.</small>
          <button className="btn">Open email draft</button>
        </form>
      </article>
      <img src={photo} alt="Care team with a patient" />
    </div>
  )
}
