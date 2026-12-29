import React, { useEffect, useState } from 'react'
import {
  AlertTriangle,
  Check,
  Filter,
  MapPin,
  Package,
  Search,
  ShoppingCart,
  Trash2,
  Truck,
  User,
  Users,
  UtensilsCrossed,
} from 'lucide-react'
import LocationPicker from './LocationPicker'
import { Alert, Badge, EmptyState, ExpiryBadge, SectionHeader } from './ui.jsx'

export default function NgoFoods({ api, view = 'browse', onCartChange, onGoCart, onGoBrowse }) {
  const [foods, setFoods] = useState([])
  const [filter, setFilter] = useState({ search: '', category: '', place: '', min: '' })
  // cart looks like { foodId: quantity }. It stays after a page refresh.
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('cart') || '{}'))
  const [msg, setMsg] = useState({ text: '', type: 'success' })
  const [deliveryMode, setDeliveryMode] = useState('VOLUNTEER')

  const load = () =>
    api('/foods')
      .then(setFoods)
      .catch(e => setMsg({ text: e.message, type: 'error' }))

  useEffect(() => {
    load()
    const t = setInterval(load, 10000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart))
    if (onCartChange) onCartChange(Object.keys(cart).length)
  }, [cart])

  const change = e => setFilter({ ...filter, [e.target.name]: e.target.value })
  const has = (text, part) => (text || '').toLowerCase().includes(part.toLowerCase())
  const categories = [...new Set(foods.map(f => f.category).filter(Boolean))]
  const shown = foods.filter(
    f =>
      has(f.name, filter.search) &&
      has(f.pickupAddress, filter.place) &&
      (!filter.category || f.category === filter.category) &&
      f.quantity >= Number(filter.min)
  )

  const inCart = foods.filter(f => cart[f.id])
  const remove = id =>
    setCart(c => {
      const next = { ...c }
      delete next[id]
      return next
    })

  // One request is sent for each food item
  const submit = async e => {
    e.preventDefault()
    const form = Object.fromEntries(new FormData(e.target))
    const results = []
    let hadError = false
    for (const f of inCart) {
      try {
        await api(`/foods/${f.id}/requests`, { ...form, quantity: Number(cart[f.id]) })
        remove(f.id)
        results.push(`${f.name}: requested`)
      } catch (err) {
        hadError = true
        results.push(`${f.name}: ${err.message}`)
      }
    }
    setMsg({ text: results.join(' · '), type: hadError ? 'warning' : 'success' })
    load()
  }

  const showBrowse = view === 'browse' || view === 'all'
  const showCart = view === 'cart' || view === 'all'

  return (
    <div className="space-y-8 animate-fade-in">
      {showBrowse && (
        <div>
          <SectionHeader
            title="Food Available Nearby"
            subtitle={`${shown.length} fresh ${shown.length === 1 ? 'listing' : 'listings'} ready to rescue`}
            action={
              onGoCart && (
                <button type="button" onClick={onGoCart} className="btn-secondary">
                  <ShoppingCart className="h-4 w-4 text-[#16A34A]" />
                  My Cart
                  {inCart.length > 0 && (
                    <span className="rounded-full bg-[#16A34A] px-2 py-0.5 text-[11px] font-bold text-white">
                      {inCart.length}
                    </span>
                  )}
                </button>
              )
            }
          />

          {/* Search & Filter Bar */}
          <div className="card mb-5 p-4">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <Filter className="h-3.5 w-3.5 text-[#16A34A]" />
              Search &amp; Filter Listings
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  name="search"
                  className="field pl-9"
                  placeholder="Search food name..."
                  value={filter.search}
                  onChange={change}
                />
              </div>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  name="place"
                  className="field pl-9"
                  placeholder="Filter by area..."
                  value={filter.place}
                  onChange={change}
                />
              </div>
              <div className="relative">
                <Package className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  name="min"
                  type="number"
                  min="1"
                  className="field pl-9"
                  placeholder="Min quantity"
                  value={filter.min}
                  onChange={change}
                />
              </div>
              <select name="category" className="field" value={filter.category} onChange={change}>
                <option value="">All categories</option>
                {categories.map(c => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          {msg.text && <Alert type={msg.type} className="mb-4">{msg.text}</Alert>}

          {shown.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No matching food found"
              description="Try adjusting your search keywords, area, or minimum quantity filter."
            />
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {shown.map(f => {
                const added = Boolean(cart[f.id])
                return (
                  <article key={f.id} className="card card-hover flex flex-col overflow-hidden">
                    <div className="relative h-44 w-full overflow-hidden bg-[#DCFCE7]/50">
                      {f.photo ? (
                        <img src={f.photo} alt={f.name} className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-[#14532D]/50">
                          <UtensilsCrossed className="h-8 w-8" />
                          <span className="text-xs font-medium">{f.category || 'Food Donation'}</span>
                        </div>
                      )}
                      <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                        {f.type && <Badge status={f.type} />}
                        {f.category && (
                          <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 backdrop-blur-sm">
                            {f.category}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col gap-3 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-base font-semibold text-[#14532D]">
                          {f.name}
                        </h3>
                        <span className="shrink-0 rounded-lg bg-[#DCFCE7] px-2.5 py-1 text-xs font-bold text-[#14532D]">
                          {f.quantity} {f.unit}
                        </span>
                      </div>

                      <div className="space-y-1.5 text-xs text-slate-600">
                        <p className="flex items-center gap-1.5">
                          <User className="h-3.5 w-3.5 shrink-0 text-[#16A34A]" />
                          <span className="font-medium text-slate-800">{f.donorName}</span>
                        </p>
                        <p className="flex items-start gap-1.5">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <span>{f.pickupAddress}</span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <ExpiryBadge expiry={f.expiry} />
                        {f.allergens && f.allergens.toLowerCase() !== 'none' && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200">
                            <AlertTriangle className="h-3 w-3 text-[#F59E0B]" />
                            Allergens: {f.allergens}
                          </span>
                        )}
                      </div>

                      <div className="mt-auto pt-2">
                        {added ? (
                          <button
                            type="button"
                            onClick={onGoCart}
                            className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] border border-green-200 bg-[#DCFCE7] px-4 py-2.5 text-sm font-semibold text-[#14532D] transition-colors hover:bg-green-200"
                          >
                            <Check className="h-4 w-4 text-[#16A34A]" />
                            In cart — View cart
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn w-full"
                            onClick={() => setCart({ ...cart, [f.id]: 1 })}
                          >
                            <ShoppingCart className="h-4 w-4" />
                            Add to cart
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      )}

      {showCart && (
        <div>
          <SectionHeader
            title={`My Cart (${inCart.length})`}
            subtitle="Review selected food items and submit your pickup request"
            action={
              onGoBrowse && (
                <button type="button" onClick={onGoBrowse} className="btn-secondary">
                  + Browse more food
                </button>
              )
            }
          />

          {msg.text && <Alert type={msg.type} className="mb-4">{msg.text}</Alert>}

          {inCart.length === 0 ? (
            <EmptyState
              icon={ShoppingCart}
              title="Your cart is empty"
              description="Browse available food listings and add items you want to request for your NGO."
              action={
                onGoBrowse && (
                  <button type="button" className="btn" onClick={onGoBrowse}>
                    Browse Available Food
                  </button>
                )
              }
            />
          ) : (
            <form onSubmit={submit} className="grid grid-cols-1 gap-5 lg:grid-cols-5">
              <div className="space-y-3 lg:col-span-3">
                {inCart.map(f => (
                  <div key={f.id} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                    <div className="h-20 w-full shrink-0 overflow-hidden rounded-xl bg-[#DCFCE7]/50 sm:w-24">
                      {f.photo ? (
                        <img src={f.photo} alt={f.name} className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[#14532D]/50">
                          <UtensilsCrossed className="h-6 w-6" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-display text-base font-semibold text-[#14532D]">
                        {f.name}
                      </h3>
                      <p className="text-xs text-slate-500">
                        Available: {f.quantity} {f.unit} · From {f.donorName}
                      </p>
                      <div className="mt-2.5 flex flex-wrap items-center gap-3">
                        <label className="text-xs font-semibold text-slate-600">
                          Request qty:
                          <input
                            type="number"
                            min="1"
                            max={f.quantity}
                            required
                            className="field ml-2 inline-block !w-24 !py-1.5"
                            value={cart[f.id]}
                            onChange={e => setCart({ ...cart, [f.id]: e.target.value || ' ' })}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => remove(f.id)}
                          className="btn-danger !px-2.5 !py-1.5 !text-xs"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="card h-fit space-y-4 p-5 lg:col-span-2">
                <h3 className="font-display text-base font-semibold text-[#14532D]">
                  Delivery Details
                </h3>

                <div>
                  <label className="label">People to be served *</label>
                  <div className="relative">
                    <Users className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      name="people"
                      type="number"
                      min="1"
                      required
                      className="field pl-9"
                      placeholder="e.g. 50"
                    />
                  </div>
                </div>

                <div>
                  <label className="label">Delivery method</label>
                  <input type="hidden" name="delivery" value={deliveryMode} />
                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      { value: 'VOLUNTEER', title: 'Volunteer', sub: 'Assigned rider', icon: Truck },
                      { value: 'SELF', title: 'Self pickup', sub: 'We collect it', icon: Package },
                    ].map(({ value, title, sub, icon: Icon }) => {
                      const active = deliveryMode === value
                      return (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setDeliveryMode(value)}
                          className={`flex flex-col items-start rounded-[10px] border p-3 text-left transition-all ${
                            active
                              ? 'border-[#22C55E] bg-[#DCFCE7]/50 text-[#14532D] ring-1 ring-[#22C55E]/40'
                              : 'border-slate-200 bg-white text-slate-600 hover:border-green-200'
                          }`}
                        >
                          <Icon className={`h-4 w-4 ${active ? 'text-[#16A34A]' : 'text-slate-400'}`} />
                          <span className="mt-1.5 text-xs font-semibold">{title}</span>
                          <span className="text-[11px] text-slate-500">{sub}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div>
                  <label className="label">Delivery address *</label>
                  <input
                    name="dropAddress"
                    required
                    className="field"
                    placeholder="Full drop-off address"
                  />
                </div>

                <LocationPicker name="dropLink" label="Delivery location" />

                <button className="btn w-full py-3">
                  Send request ({inCart.length} {inCart.length === 1 ? 'item' : 'items'})
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  )
}
