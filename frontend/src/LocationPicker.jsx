import React, { useState } from 'react'

export default function LocationPicker({ name, label }) {
  const [link, setLink] = useState('')
  const [msg, setMsg] = useState('')

  const locate = () => {
    setMsg('Finding you...')
    navigator.geolocation.getCurrentPosition(
      p => { setLink(`https://www.google.com/maps?q=${p.coords.latitude.toFixed(6)},${p.coords.longitude.toFixed(6)}`); setMsg('Location added') },
      () => setMsg('Could not get your location. Paste a Google Maps link instead.'),
      { enableHighAccuracy: true, timeout: 10000 })
  }

  return (
    <div className="mt-3 text-sm">
      <p className="font-semibold">{label}</p>
      <button type="button" className="mt-1 font-semibold text-green-700 underline" onClick={locate}>📍 Use my current location</button>
      <input name={name} type="url" required maxLength="255" className="field !mt-1" placeholder="Or paste a Google Maps link"
        value={link} onChange={e => setLink(e.target.value)} />
      {link.startsWith('http') && <a className="underline" href={link} target="_blank" rel="noreferrer">Open in Maps to check</a>}
      {msg && <p role="status">{msg}</p>}
    </div>
  )
}
