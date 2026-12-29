import React, { useEffect, useState } from 'react'
import Panels from './Panels.jsx'
import DonorFoods, { shrink } from './DonorFoods.jsx'
import NgoFoods from './NgoFoods.jsx'
import Volunteer from './Volunteer.jsx'
import { AdminPanel, Support } from './Manage.jsx'
import Notifications from './Notifications.jsx'
import LocationPicker from './LocationPicker.jsx'
import Reports from './Reports.jsx'

const FOOD = [['name', 'Food name'], ['category', 'Category'], ['type', 'Veg or non-veg'], ['quantity', 'Quantity', 'number'],
  ['unit', 'Unit (plates, kg)'], ['expiry', 'Best before', 'datetime-local'], ['pickupAddress', 'Pickup address'],
   ['phone', 'Contact phone'], ['storage', 'Storage (room, fridge)'], ['allergens', 'Allergens (or None)']]

function AddFood({ onSend }) {
  const submit = async e => {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.target))
    data.photo = data.photo.size ? await shrink(data.photo) : null
    onSend(data)
  }
  return (
    <form onSubmit={submit}>
      <label className="mt-2 block text-sm">Food photo
        <input name="photo" type="file" accept="image/*" className="block" />
      </label>
      {FOOD.map(([name, label, type = 'text']) => (
        <label key={name} className="mt-2 block text-sm">{label}
          <input name={name} type={type} min="1" required className="field !mt-1" />
        </label>
      ))}
      <LocationPicker name="mapLink" label="Pickup location" />
      <button className="btn">Post food</button>
    </form>
  )
}

export default function Dashboard({ me, api, logout }) {
  const [list, setList] = useState([])
  const [codes, setCodes] = useState([])
  const [msg, setMsg] = useState('')
  const admin = me.role === 'ADMIN'
  const giver = me.role === 'DONOR' || me.role === 'NGO'

  const load = async () => {
    try {
      if (admin) setList(await api('/admin/pending'))
      if (giver) { setList(await api('/requests')); setCodes(await api('/codes')) }
    } catch (e) { setMsg(e.message) }
  }
  useEffect(() => { load(); const t = setInterval(load, 10000); return () => clearInterval(t) }, [])

  const send = async (path, body = {}) => {
    try { await api(path, body); setMsg('Saved'); load() }
    catch (e) { setMsg(e.message) }
  }
  const Act = ({ id, name, label }) => <button className="mr-4 font-semibold text-green-700 underline" onClick={() => send(`/requests/${id}/${name}`)}>{label}</button>

  return (
    <div className="box">
      <h1 className="text-2xl font-bold">{me.role} dashboard</h1>
      <p>Welcome, {me.name}</p>
      <Notifications me={me} api={api} />
      <Panels me={me} api={api} />
      {msg && <p role="status" className="mt-2 font-semibold">{msg}</p>}

      {admin && list.map(u => (
        <div key={u.id} className="mt-3 border-t pt-2">{u.name} ({u.role}), {u.phone}<br />
          <button className="mr-4 text-green-700 underline" onClick={() => send('/admin/users/' + u.id, { status: 'APPROVED' })}>Approve</button>
          <button className="text-red-700 underline" onClick={() => { const reason = prompt('Reason for rejection'); if (reason) send('/admin/users/' + u.id, { status: 'REJECTED', reason }) }}>Reject</button>
        </div>
      ))}

      {me.role === 'DONOR' && <>
        <details className="mt-3"><summary className="cursor-pointer font-semibold">+ Add Food</summary>
          <AddFood onSend={v => send('/foods', v)} />
        </details>
        <DonorFoods api={api} />
      </>}
      {me.role === 'NGO' && <NgoFoods api={api} />}
      {me.role === 'VOLUNTEER' && <Volunteer api={api} />}

      {giver && <>
        {codes.map(c => <p key={c} className="mt-3 rounded-lg bg-green-100 p-3 font-bold">{c}</p>)}
        <h2 className="mt-5 font-bold">Requests</h2>
        {list.filter(r => r.food).map(r => (
          <div key={r.id} className="mt-3 border-t border-green-200 pt-2">
            <p><b>{r.food.name}</b>, {r.quantity} {r.food.unit}: {r.status}</p>
            {r.rejectReason && <p className="text-sm">Reason: {r.rejectReason}</p>}
            {me.role === 'DONOR' && <p className="text-sm">{r.ngoName}{r.status !== 'PENDING' && `, ${r.ngoPhone}`}</p>}
            {me.role === 'DONOR' && r.status === 'PENDING' && <><Act id={r.id} name="approve" label="Approve" /><Act id={r.id} name="reject" label="Reject" /></>}
            {me.role === 'NGO' && ((r.status === 'PICKED_UP' && r.dropped) || (r.status === 'APPROVED' && r.delivery === 'SELF')) && <Act id={r.id} name="received" label="Confirm received" />}
          </div>
        ))}
      </>}

      {admin && <Reports api={api} />}
      {admin && <AdminPanel api={api} />}
      {!admin && <Support api={api} />}
      <button className="btn" onClick={logout}>Log out</button>
    </div>
  )
}
