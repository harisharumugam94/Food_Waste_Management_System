import React, { useState } from 'react'
import { ExternalLink, LocateFixed, MapPin } from 'lucide-react'

export default function LocationPicker({ name, label }) {
  const [link, setLink] = useState('')
  const [msg, setMsg] = useState('')
  const [error, setError] = useState(false)

  const locate = () => {
    setError(false)
    setMsg('Finding your location...')
    navigator.geolocation.getCurrentPosition(
      p => {
        setLink(`https://www.google.com/maps?q=${p.coords.latitude.toFixed(6)},${p.coords.longitude.toFixed(6)}`)
        setMsg('Current location added')
      },
      () => {
        setError(true)
        setMsg('Could not get your location. Paste a Google Maps link instead.')
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="label !mb-0">{label}</label>
        <button
          type="button"
          onClick={locate}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-semibold text-[#14532D] transition-colors hover:bg-green-200"
        >
          <LocateFixed className="h-3.5 w-3.5" />
          Use my current location
        </button>
      </div>
      <div className="relative">
        <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          name={name}
          type="url"
          required
          maxLength="255"
          className="field pl-9"
          placeholder="Or paste a Google Maps link"
          value={link}
          onChange={e => setLink(e.target.value)}
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        {msg ? (
          <p role="status" className={error ? 'font-medium text-amber-700' : 'font-medium text-[#16A34A]'}>
            {msg}
          </p>
        ) : <span />}
        {link.startsWith('http') && (
          <a
            className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:underline"
            href={link}
            target="_blank"
            rel="noreferrer"
          >
            Open in Maps
            <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>
    </div>
  )
}
