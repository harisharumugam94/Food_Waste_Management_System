import React, { useEffect, useState } from 'react'
import LocationPicker from './LocationPicker'

const box = 'mt-3 rounded-lg border border-green-200 p-3'

export default function NgoFoods({ api }) {
  const [foods, setFoods] = useState([])
  const [filter, setFilter] = useState({ search: '', category: '', place: '', min: '' })
  // cart looks like { foodId: quantity }. It stays after a page refresh.
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('cart') || '{}'))
  const [msg, setMsg] = useState('')

  const load = () => api('/foods').then(setFoods).catch(e => setMsg(e.message))
  useEffect(() => { load(); const t = setInterval(load, 10000); return () => clearInterval(t) }, [])
  useEffect(() => localStorage.setItem('cart', JSON.stringify(cart)), [cart])

  const change = e => setFilter({ ...filter, [e.target.name]: e.target.value })
  const has = (text, part) => (text || '').toLowerCase().includes(part.toLowerCase())
  const categories = [...new Set(foods.map(f => f.category))]
  const shown = foods.filter(f =>
    has(f.name, filter.search) &&
    has(f.pickupAddress, filter.place) &&
    (!filter.category || f.category === filter.category) &&
    f.quantity >= Number(filter.min))

  const inCart = foods.filter(f => cart[f.id])
  const remove = id => setCart(c => { const next = { ...c }; delete next[id]; return next })

  // One request is sent for each food item
  const submit = async e => {
    e.preventDefault()
    const form = Object.fromEntries(new FormData(e.target))
    const results = []
    for (const f of inCart) {
      try {
        await api(`/foods/${f.id}/requests`, { ...form, quantity: Number(cart[f.id]) })
        remove(f.id)
        results.push(`${f.name}: requested`)
      } catch (err) { results.push(`${f.name}: ${err.message}`) }
    }
    setMsg(results.join('. '))
    load()
  }

  return (
    <div className="mt-5">
      <h2 className="font-bold">Food available now</h2>
      <input name="search" className="field" placeholder="Search food name" onChange={change} />
      <input name="place" className="field" placeholder="Filter by area" onChange={change} />
      <input name="min" type="number" min="1" className="field" placeholder="Minimum quantity" onChange={change} />
      <select name="category" className="field" onChange={change}>
        <option value="">All categories</option>
        {categories.map(c => <option key={c}>{c}</option>)}
      </select>

      {shown.length === 0 && <p className="mt-3">No food matches.</p>}
      {shown.map(f => (
        <div key={f.id} className={box}>
          {f.photo && <img src={f.photo} alt={f.name} className="mb-2 h-40 w-full rounded-lg object-cover" />}
          <p><b>{f.name}</b> ({f.type}): {f.quantity} {f.unit}</p>
          <p className="text-sm">From {f.donorName}, {f.pickupAddress}</p>
          <p className="text-sm">Best before {new Date(f.expiry).toLocaleString()}. Allergens: {f.allergens}</p>
          {cart[f.id]
            ? <p className="font-semibold">In cart</p>
            : <button className="font-semibold text-green-700 underline" onClick={() => setCart({ ...cart, [f.id]: 1 })}>Add to cart</button>}
        </div>
      ))}

      <h2 className="mt-5 font-bold">My cart ({inCart.length})</h2>
      {msg && <p role="status" className="font-semibold">{msg}</p>}
      {inCart.length > 0 && (
        <form onSubmit={submit}>
          {inCart.map(f => (
            <div key={f.id} className={box}>
              <label className="text-sm">{f.name}, quantity (up to {f.quantity})
                <input type="number" min="1" max={f.quantity} required className="field" value={cart[f.id]}
                  onChange={e => setCart({ ...cart, [f.id]: e.target.value || ' ' })} />
              </label>
              <button type="button" className="text-red-700 underline" onClick={() => remove(f.id)}>Remove</button>
            </div>
          ))}
          <input name="people" type="number" min="1" required className="field" placeholder="People to be served" />
          <select name="delivery" className="field">
            <option value="VOLUNTEER">Volunteer delivery</option>
            <option value="SELF">We will pick up</option>
          </select>
          <input name="dropAddress" required className="field" placeholder="Delivery address" />
          <LocationPicker name="dropLink" label="Delivery location" />
          <button className="btn">Send request</button>
        </form>
      )}
    </div>
  )
}
