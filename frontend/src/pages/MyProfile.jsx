import { useContext, useState } from 'react'
import { AppContext } from '../context/store'
import { toast } from 'react-toastify'
import axios from 'axios'

export default function MyProfile() {
  const {
    userData: user,
    profileError,
    token,
    login,
    loadUserProfileData,
    backendUrl,
  } = useContext(AppContext)
  const [saving, setSaving] = useState(false)
  const [edit, setEdit] = useState(false)
  if (profileError)
    return (
      <div className="wrap notice">
        Unable to load your profile.{' '}
        <button className="link" onClick={loadUserProfileData}>
          Retry
        </button>
      </div>
    )
  if (!user) return <div className="wrap notice">Loading your profile…</div>
  async function save(event) {
    event.preventDefault()
    const payload = new FormData(event.currentTarget)
    if (!payload.get('name').trim()) return toast.error('Enter your name.')
    if (!payload.get('image').size) payload.delete('image')
    payload.set('address', JSON.stringify({ line1: payload.get('line1'), line2: payload.get('line2') }))
    setSaving(true)
    try {
      const { data } = await axios.post(backendUrl + '/api/user/update-profile', payload, {
        headers: { token },
      })
      if (data.expired) return login(null)
      if (!data.success) return toast.error(data.message)
      await loadUserProfileData()
      setEdit(false)
      toast.success('Profile saved')
    } catch {
      toast.error('Could not update your profile.')
    } finally {
      setSaving(false)
    }
  }
  return (
    <div className="wrap page">
      <div className="profile panel stack">
        <h1>My profile</h1>
        <img width="86" height="86" className="avatar" alt="" src={user.image} />
        <p>{user.email}</p>
        {edit ? (
          <form className="stack" onSubmit={save}>
            <label>
              Profile photo
              <input name="image" type="file" accept="image/*" />
            </label>
            <label>
              Full name
              <input name="name" defaultValue={user.name} required />
            </label>
            <label>
              Phone
              <input
                name="phone"
                type="tel"
                pattern="[+0-9 \(\)\-]{7,20}"
                defaultValue={user.phone === '000000000' ? '' : user.phone}
                required
              />
            </label>
            <label>
              Date of birth
              <input
                name="dob"
                type="date"
                defaultValue={user.dob === 'Not Selected' ? '' : user.dob}
                required
                max={new Date().toLocaleDateString('sv-SE')}
              />
            </label>
            <label>
              Gender
              <select name="gender" defaultValue={user.gender}>
                <option>Not Selected</option>
                <option>Female</option>
                <option>Male</option>
                <option>Other</option>
                <option>Not Specified</option>
              </select>
            </label>
            <label>
              Address line 1<input name="line1" defaultValue={user.address?.line1} />
            </label>
            <label>
              Address line 2<input name="line2" defaultValue={user.address?.line2} />
            </label>
            <div className="actions">
              <button className="btn" disabled={saving}>
                {saving ? 'Saving…' : 'Save changes'}
              </button>
              <button type="button" disabled={saving} onClick={() => setEdit(false)}>
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <>
            <h2>{user.name}</h2>
            <p>Phone · {user.phone === '000000000' ? 'Not provided' : user.phone}</p>
            <p>Date of birth · {user.dob}</p>
            <p>Gender · {user.gender}</p>
            <p>
              Address ·{' '}
              {[user.address?.line1, user.address?.line2].filter(Boolean).join(', ') || 'Not provided'}
            </p>
            <button className="btn" onClick={() => setEdit(true)}>
              Edit profile
            </button>
          </>
        )}
      </div>
    </div>
  )
}
