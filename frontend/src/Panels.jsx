import React, { useEffect, useState } from 'react'
import {
  Building2,
  CheckCircle2,
  Clock,
  HeartHandshake,
  KeyRound,
  Mail,
  MapPin,
  Package,
  Phone,
  Scale,
  TrendingUp,
  Truck,
  User,
  Users,
  Utensils,
} from 'lucide-react'
import { Alert } from './ui.jsx'

function pickStatMeta(label, index) {
  const key = label.toLowerCase()
  const styles = [
    { icon: Package, bg: 'bg-[#DCFCE7]', color: 'text-[#14532D]' },
    { icon: Clock, bg: 'bg-amber-50', color: 'text-[#F59E0B]' },
    { icon: CheckCircle2, bg: 'bg-green-50', color: 'text-[#16A34A]' },
    { icon: Scale, bg: 'bg-blue-50', color: 'text-[#2563EB]' },
  ]
  if (key.includes('pending') || key.includes('waiting') || key.includes('open'))
    return { icon: Clock, bg: 'bg-amber-50', color: 'text-[#F59E0B]' }
  if (key.includes('complete') || key.includes('delivered') || key.includes('received') || key.includes('approved'))
    return { icon: CheckCircle2, bg: 'bg-[#DCFCE7]', color: 'text-[#16A34A]' }
  if (key.includes('saved') || key.includes('kg') || key.includes('plate'))
    return { icon: Scale, bg: 'bg-[#DCFCE7]', color: 'text-[#14532D]' }
  if (key.includes('user') || key.includes('people') || key.includes('served') || key.includes('donor') || key.includes('ngo'))
    return { icon: Users, bg: 'bg-blue-50', color: 'text-[#2563EB]' }
  if (key.includes('deliver') || key.includes('task') || key.includes('pickup'))
    return { icon: Truck, bg: 'bg-blue-50', color: 'text-[#2563EB]' }
  if (key.includes('request'))
    return { icon: HeartHandshake, bg: 'bg-amber-50', color: 'text-[#F59E0B]' }
  if (key.includes('food') || key.includes('donation'))
    return { icon: Utensils, bg: 'bg-[#DCFCE7]', color: 'text-[#14532D]' }
  return styles[index % styles.length] || { icon: TrendingUp, bg: 'bg-[#DCFCE7]', color: 'text-[#14532D]' }
}

export function StatCards({ api }) {
  const [cards, setCards] = useState({})
  const [msg, setMsg] = useState('')

  useEffect(() => {
    const load = () => api('/overview').then(setCards).catch(e => setMsg(e.message))
    load()
    const timer = setInterval(load, 10000)
    return () => clearInterval(timer)
  }, [])

  const entries = Object.entries(cards)

  return (
    <div>
      {msg && <Alert type="error" className="mb-4">{msg}</Alert>}
      {entries.length === 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map(i => (
            <div key={i} className="card h-28 animate-pulse p-5">
              <div className="h-3 w-24 rounded bg-slate-100" />
              <div className="mt-4 h-7 w-16 rounded bg-slate-200" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {entries.map(([label, value], idx) => {
            const { icon: Icon, bg, color } = pickStatMeta(label, idx)
            return (
              <div key={label} className="card card-hover flex items-start justify-between p-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {label}
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold tracking-tight text-[#14532D]">
                    {value}
                  </p>
                </div>
                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${bg} ${color}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export function ProfileSettings({ me, api }) {
  const [profile, setProfile] = useState(null)
  const [msg, setMsg] = useState({ text: '', type: 'success' })

  useEffect(() => {
    if (me.role !== 'ADMIN') {
      api('/me').then(setProfile).catch(e => setMsg({ text: e.message, type: 'error' }))
    }
  }, [])

  const submit = (path, done) => async e => {
    e.preventDefault()
    const form = e.target
    try {
      await api(path, Object.fromEntries(new FormData(form)))
      setMsg({ text: done, type: 'success' })
      if (path === '/me/password') form.reset()
    } catch (err) {
      setMsg({ text: err.message, type: 'error' })
    }
  }

  if (me.role === 'ADMIN') {
    return (
      <div className="card p-6">
        <p className="text-sm text-slate-600">Signed in as administrator <b>{me.name}</b>.</p>
      </div>
    )
  }

  return (
    <div className="space-y-5 animate-fade-in">
      {msg.text && <Alert type={msg.type}>{msg.text}</Alert>}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="card p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#14532D]">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-semibold text-[#14532D]">My Profile</h3>
              <p className="text-xs text-slate-500">Keep your contact details up to date</p>
            </div>
          </div>

          {!profile ? (
            <div className="space-y-3">
              <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
              <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
            </div>
          ) : (
            <>
              <div className="mb-5 flex flex-wrap gap-3 rounded-[10px] bg-slate-50 p-3 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-[#16A34A]" />
                  {profile.email}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-[#16A34A]" />
                  {profile.phone}
                </span>
              </div>

              <form onSubmit={submit('/me', 'Profile updated successfully')} className="space-y-4">
                <div>
                  <label className="label">Full name</label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input name="name" className="field pl-9" defaultValue={profile.name} placeholder="Name" required />
                  </div>
                </div>
                <div>
                  <label className="label">Address</label>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input name="address" className="field pl-9" defaultValue={profile.address} placeholder="Address" required />
                  </div>
                </div>
                <div>
                  <label className="label">Organisation</label>
                  <div className="relative">
                    <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      name="organisation"
                      className="field pl-9"
                      defaultValue={profile.organisation || ''}
                      placeholder="Organisation (optional)"
                    />
                  </div>
                </div>
                <button className="btn w-full sm:w-auto">Save profile</button>
              </form>
            </>
          )}
        </div>

        <div className="card p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-[#F59E0B]">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-semibold text-[#14532D]">Change Password</h3>
              <p className="text-xs text-slate-500">Use a strong password to protect your account</p>
            </div>
          </div>

          <form onSubmit={submit('/me/password', 'Password changed successfully')} className="space-y-4">
            <div>
              <label className="label">Current password</label>
              <input name="oldPassword" type="password" className="field" placeholder="Enter current password" required />
            </div>
            <div>
              <label className="label">New password</label>
              <input name="newPassword" type="password" className="field" placeholder="Enter new password" required />
            </div>
            <button className="btn w-full sm:w-auto">Update password</button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default function Panels({ me, api }) {
  return (
    <div className="space-y-5">
      <StatCards api={api} />
      <ProfileSettings me={me} api={api} />
    </div>
  )
}
