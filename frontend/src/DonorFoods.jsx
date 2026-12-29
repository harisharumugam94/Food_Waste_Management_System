import React, { useEffect, useState } from 'react'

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

const status = f => f.cancelled ? 'Cancelled'
  : new Date(f.expiry) < new Date() ? 'Expired'
  : f.quantity === 0 ? 'All given out' : 'Available'

export default function DonorFoods({ api }) {
  const [foods, setFoods] = useState([])
  const [msg, setMsg] = useState('')
  const load = () => api('/donor/foods').then(setFoods).catch(e => setMsg(e.message))
  useEffect(() => { load(); const t = setInterval(load, 10000); return () => clearInterval(t) }, [])

  const send = async (path, body) => {
    try { await api('/donor/foods/' + path, body); setMsg('Saved'); load() }
    catch (e) { setMsg(e.message) }
  }

  const upload = async (id, file) => {
    if (!file) return
    try { send(id + '/photo', { photo: await shrink(file) }) }
    catch { setMsg('That file is not a picture') }
  }

  const active = foods.filter(f => !f.cancelled && new Date(f.expiry) > new Date())
  const history = foods.filter(f => !active.includes(f))

  return (
    <div className="mt-5">
      <h2 className="font-bold">My donations</h2>
      {msg && <p role="status" className="font-semibold">{msg}</p>}

      {active.map(f => (
        <div key={f.id} className="mt-3 rounded-lg border border-green-200 p-3">
          {f.photo && <img src={f.photo} alt={f.name} className="mb-2 h-40 w-full rounded-lg object-cover" />}
          <p><b>{f.name}</b>: {f.quantity} {f.unit} ({status(f)})</p>

          <label className="mt-2 block text-sm">{f.photo ? 'Replace photo' : 'Add photo'}
            <input type="file" accept="image/*" className="block" onChange={e => upload(f.id, e.target.files[0])} />
          </label>
          {f.photo && <button className="text-sm underline" onClick={() => send(f.id + '/photo', { photo: '' })}>Remove photo</button>}

          <form key={f.quantity} className="mt-2 flex gap-2" onSubmit={e => { e.preventDefault(); send(f.id, { quantity: Number(e.target.quantity.value) }) }}>
            <input name="quantity" type="number" min="1" required defaultValue={f.quantity} className="w-24 rounded-lg border border-green-300 p-2" />
            <button className="font-semibold text-green-700 underline">Update quantity</button>
          </form>

          <button className="mt-2 font-semibold text-red-700 underline"
            onClick={() => window.confirm('Cancel this donation?') && send(f.id + '/cancel', {})}>Cancel donation</button>
        </div>
      ))}

      <h2 className="mt-5 font-bold">History</h2>
      {history.map(f => <p key={f.id} className="text-sm">{f.name}: {status(f)}</p>)}
    </div>
  )
}
