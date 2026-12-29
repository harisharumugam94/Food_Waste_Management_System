import React, { useEffect, useState } from 'react'

export default function Panels({ me, api }) {
  const [cards, setCards] = useState({})
  const [profile, setProfile] = useState(null)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    const load = () => api('/overview').then(setCards).catch(e => setMsg(e.message))
    load()
    if (me.role !== 'ADMIN') api('/me').then(setProfile).catch(e => setMsg(e.message))
    const timer = setInterval(load, 10000)
    return () => clearInterval(timer)
  }, [])

  const submit = (path, done) => async e => {
    e.preventDefault()
    const form = e.target
    try {
      await api(path, Object.fromEntries(new FormData(form)))
      setMsg(done)
      if (path === '/me/password') form.reset()
    } catch (err) { setMsg(err.message) }
  }

  return (
    <>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {Object.entries(cards).map(([label, value]) => (
          <div key={label} className="rounded-xl border border-green-200 bg-green-50 p-3">
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-sm">{label}</p>
          </div>
        ))}
      </div>

      {msg && <p role="status" className="mt-3 font-semibold">{msg}</p>}

      {profile && (
        <>
          <details className="mt-4">
            <summary className="cursor-pointer font-semibold">My profile</summary>
            <p className="mt-2 text-sm">{profile.email}, {profile.phone}</p>
            <form onSubmit={submit('/me', 'Profile saved')}>
              <input name="name" className="field" defaultValue={profile.name} placeholder="Name" required />
              <input name="address" className="field" defaultValue={profile.address} placeholder="Address" required />
              <input name="organisation" className="field" defaultValue={profile.organisation || ''} placeholder="Organisation" />
              <button className="btn">Save profile</button>
            </form>
          </details>

          <details className="mt-3">
            <summary className="cursor-pointer font-semibold">Change password</summary>
            <form onSubmit={submit('/me/password', 'Password changed')}>
              <input name="oldPassword" type="password" className="field" placeholder="Old password" required />
              <input name="newPassword" type="password" className="field" placeholder="New password" required />
              <button className="btn">Change password</button>
            </form>
          </details>
        </>
      )}
    </>
  )
}
