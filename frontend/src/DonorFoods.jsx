import React, { useEffect, useState } from 'react'
import {
  Camera,
  History,
  ImageOff,
  Package,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react'
import { Alert, Badge, EmptyState, ExpiryBadge, SectionHeader } from './ui.jsx'

// Shrinks the picture in the browser so it is small enough to save
export async function shrink(file) {
  const img = await createImageBitmap(file)
  const scale = Math.min(1, 600 / Math.max(img.width, img.height))
  const canvas = document.createElement('canvas')
  canvas.width = img.width * scale
  canvas.height = img.height * scale
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.7)
}

const getStatus = f =>
  f.cancelled
    ? 'Cancelled'
    : new Date(f.expiry) < new Date()
      ? 'Expired'
      : f.quantity === 0
        ? 'All given out'
        : 'Available'

export default function DonorFoods({ api, onAddClick }) {
  const [foods, setFoods] = useState([])
  const [msg, setMsg] = useState({ text: '', type: 'success' })

  const load = () =>
    api('/donor/foods')
      .then(setFoods)
      .catch(e => setMsg({ text: e.message, type: 'error' }))

  useEffect(() => {
    load()
    const t = setInterval(load, 10000)
    return () => clearInterval(t)
  }, [])

  const send = async (path, body) => {
    try {
      await api('/donor/foods/' + path, body)
      setMsg({ text: 'Donation updated', type: 'success' })
      load()
    } catch (e) {
      setMsg({ text: e.message, type: 'error' })
    }
  }

  const upload = async (id, file) => {
    if (!file) return
    try {
      send(id + '/photo', { photo: await shrink(file) })
    } catch {
      setMsg({ text: 'That file is not a valid picture', type: 'error' })
    }
  }

  const active = foods.filter(f => !f.cancelled && new Date(f.expiry) > new Date())
  const history = foods.filter(f => !active.includes(f))

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <SectionHeader
          title="Active Donations"
          subtitle={`${active.length} active ${active.length === 1 ? 'listing' : 'listings'} available for NGOs`}
          action={
            onAddClick && (
              <button type="button" className="btn" onClick={onAddClick}>
                + Add Donation
              </button>
            )
          }
        />

        {msg.text && <Alert type={msg.type} className="mb-4">{msg.text}</Alert>}

        {active.length === 0 ? (
          <EmptyState
            icon={UtensilsCrossed}
            title="No active donations yet"
            description="Share surplus food with nearby NGOs before it expires."
            action={
              onAddClick && (
                <button type="button" className="btn" onClick={onAddClick}>
                  Post your first donation
                </button>
              )
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {active.map(f => {
              const st = getStatus(f)
              return (
                <article key={f.id} className="card card-hover flex flex-col overflow-hidden">
                  {/* Food Image */}
                  <div className="relative h-44 w-full overflow-hidden bg-[#DCFCE7]/50">
                    {f.photo ? (
                      <img src={f.photo} alt={f.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-[#14532D]/50">
                        <UtensilsCrossed className="h-8 w-8" />
                        <span className="text-xs font-medium">No photo added</span>
                      </div>
                    )}
                    <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                      <Badge status={st} />
                    </div>
                  </div>

                  {/* Body */}
                  <div className="flex flex-1 flex-col gap-3 p-4">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-base font-semibold text-[#14532D]">
                          {f.name}
                        </h3>
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#DCFCE7] px-2.5 py-1 text-xs font-bold text-[#14532D]">
                          <Package className="h-3.5 w-3.5" />
                          {f.quantity} {f.unit}
                        </span>
                      </div>
                      <div className="mt-2">
                        <ExpiryBadge expiry={f.expiry} />
                      </div>
                    </div>

                    {/* Photo Controls */}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <label className="btn-secondary cursor-pointer !px-3 !py-1.5 !text-xs">
                        <Camera className="h-3.5 w-3.5" />
                        {f.photo ? 'Replace photo' : 'Add photo'}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={e => upload(f.id, e.target.files[0])}
                        />
                      </label>
                      {f.photo && (
                        <button
                          type="button"
                          onClick={() => send(f.id + '/photo', { photo: '' })}
                          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
                        >
                          <ImageOff className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      )}
                    </div>

                    {/* Update quantity & cancel */}
                    <div className="mt-auto space-y-2.5 border-t border-slate-100 pt-3">
                      <form
                        key={f.quantity}
                        className="flex items-center gap-2"
                        onSubmit={e => {
                          e.preventDefault()
                          send(f.id, { quantity: Number(e.target.quantity.value) })
                        }}
                      >
                        <input
                          name="quantity"
                          type="number"
                          min="1"
                          required
                          defaultValue={f.quantity}
                          aria-label="Quantity"
                          className="field w-24 !py-1.5 !text-sm"
                        />
                        <button className="btn-secondary flex-1 !py-1.5 !text-xs">
                          Update quantity
                        </button>
                      </form>

                      <button
                        type="button"
                        className="btn-danger w-full !py-1.5 !text-xs"
                        onClick={() =>
                          window.confirm('Cancel this donation?') && send(f.id + '/cancel', {})
                        }
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Cancel donation
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>

      {/* History Table */}
      <div>
        <SectionHeader
          title="Donation History"
          subtitle="Past, expired, or cancelled listings"
        />
        {history.length === 0 ? (
          <div className="card flex items-center gap-3 p-5 text-sm text-slate-500">
            <History className="h-5 w-5 text-slate-400" />
            <span>No past donations yet.</span>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Food Item</th>
                  <th>Quantity</th>
                  <th>Expiry</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {history.map(f => (
                  <tr key={f.id}>
                    <td className="font-semibold text-slate-800">{f.name}</td>
                    <td>{f.quantity} {f.unit}</td>
                    <td className="text-xs text-slate-500">
                      {f.expiry ? new Date(f.expiry).toLocaleString() : '—'}
                    </td>
                    <td>
                      <Badge status={getStatus(f)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
