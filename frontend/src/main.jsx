import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useNavigate,
  useSearchParams,
} from 'react-router-dom'
import { ArrowRight, HeartHandshake, Leaf, ShieldCheck, Truck } from 'lucide-react'
import './index.css'
import Dashboard from './Dashboard.jsx'
import { Alert, BrandLogo } from './ui.jsx'

const user = () => JSON.parse(localStorage.getItem('user') || 'null')

async function api(path, body) {
  const t = user()?.token
  const res = await fetch('/api' + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', ...(t && { Authorization: 'Bearer ' + t }) },
    body: body && JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.message || 'Request failed. Please log in again.')
  return data
}

function AuthShell({ title, subtitle, wide = false, children }) {
  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      {/* Left Eco Brand Panel (Desktop) */}
      <aside className="relative hidden w-[420px] shrink-0 flex-col justify-between overflow-hidden bg-[#14532D] p-10 text-white lg:flex xl:w-[460px]">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#22C55E]/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#F59E0B]/10 blur-3xl" />

        <div className="relative">
          <BrandLogo light subtitle="Food Waste Management" />
          <h2 className="mt-12 font-display text-3xl font-bold leading-tight text-white">
            Turn surplus food into community impact.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-green-100/80">
            Connect donors, NGOs, and volunteers on one reliable platform to rescue fresh food
            before it goes to waste.
          </p>
        </div>

        <div className="relative space-y-4">
          {[
            { icon: Leaf, title: 'Sustainable Rescue', text: 'Track expiry windows and reduce food waste.' },
            { icon: HeartHandshake, title: 'Trusted Network', text: 'Verified NGOs and transparent donation requests.' },
            { icon: Truck, title: 'Smart Delivery', text: 'OTP-verified pickups with live volunteer tracking.' },
          ].map(({ icon: Icon, title: t, text }) => (
            <div key={t} className="flex items-start gap-3 rounded-xl bg-white/5 p-3.5 ring-1 ring-white/10">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#22C55E]/20 text-[#86EFAC]">
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">{t}</p>
                <p className="text-xs text-green-100/75">{text}</p>
              </div>
            </div>
          ))}

          <div className="flex items-center gap-2 pt-2 text-xs text-green-200/75">
            <ShieldCheck className="h-4 w-4 text-[#22C55E]" />
            <span>Eco-Friendly · Verified · Real-Time Coordination</span>
          </div>
        </div>
      </aside>

      {/* Right Form Panel */}
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-10 sm:px-8">
        <div className="mb-6 lg:hidden">
          <BrandLogo subtitle="Food Waste Management" />
        </div>

        <div className={`card w-full p-6 sm:p-8 animate-fade-in ${wide ? 'max-w-xl' : 'max-w-md'}`}>
          <div className="mb-6">
            <h1 className="font-display text-2xl font-bold text-[#14532D]">{title}</h1>
            {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
          </div>
          {children}
        </div>

        <p className="mt-6 text-xs text-slate-400">
          FoodBridge — Reducing food waste, one meal at a time.
        </p>
      </main>
    </div>
  )
}

function Form({ title, subtitle, fields, button, onSend, wide = false, children }) {
  const [values, setValues] = useState({})
  const [msg, setMsg] = useState({ text: '', type: 'info' })
  const [busy, setBusy] = useState(false)

  const set = e => setValues({ ...values, [e.target.name]: e.target.value })
  const send = async e => {
    e.preventDefault()
    setBusy(true)
    setMsg({ text: '', type: 'info' })
    try {
      const res = await onSend(values)
      if (res?.message) setMsg({ text: res.message, type: 'success' })
    } catch (err) {
      setMsg({ text: err.message, type: 'error' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell title={title} subtitle={subtitle} wide={wide}>
      <form onSubmit={send} className="space-y-4">
        <div className={wide ? 'grid grid-cols-1 gap-4 sm:grid-cols-2' : 'space-y-4'}>
          {fields.map(([name, label, type = 'text', required = true]) => (
            <div key={name} className={wide && name === 'address' ? 'sm:col-span-2' : ''}>
              <label className="label">
                {label}
                {required && <span className="ml-0.5 text-[#DC2626]">*</span>}
              </label>
              {type === 'select' ? (
                <select name={name} className="field" required onChange={set} defaultValue="">
                  <option value="" disabled>
                    Select your role
                  </option>
                  {['DONOR', 'NGO', 'VOLUNTEER'].map(r => (
                    <option key={r} value={r}>
                      {r === 'NGO' ? 'NGO / Charity' : r.charAt(0) + r.slice(1).toLowerCase()}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  name={name}
                  type={type}
                  className="field"
                  required={required}
                  placeholder={label}
                  onChange={set}
                />
              )}
            </div>
          ))}
        </div>

        <button className="btn mt-2 w-full py-3" disabled={busy}>
          {busy ? 'Please wait...' : button}
          {!busy && <ArrowRight className="h-4 w-4" />}
        </button>

        {msg.text && <Alert type={msg.type}>{msg.text}</Alert>}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-sm font-medium text-[#16A34A]">
          {children}
        </div>
      </form>
    </AuthShell>
  )
}

function Login() {
  const go = useNavigate()
  return (
    <Form
      title="Welcome back"
      subtitle="Sign in to your FoodBridge dashboard"
      button="Log in"
      fields={[
        ['identifier', 'Email or phone number'],
        ['password', 'Password', 'password'],
      ]}
      onSend={async v => {
        localStorage.setItem('user', JSON.stringify(await api('/auth/login', v)))
        go('/dashboard')
      }}
    >
      <Link to="/register" className="hover:text-[#14532D] hover:underline">
        Create an account
      </Link>
      <Link to="/forgot" className="text-slate-500 hover:text-[#14532D] hover:underline">
        Forgot password?
      </Link>
    </Form>
  )
}

const Register = () => (
  <Form
    wide
    title="Create your account"
    subtitle="Join as a food donor, NGO, or delivery volunteer"
    button="Register"
    onSend={v => api('/auth/register', v)}
    fields={[
      ['name', 'Full name'],
      ['phone', 'Phone number', 'tel'],
      ['address', 'Address'],
      ['email', 'Email', 'email'],
      ['password', 'Password', 'password'],
      ['role', 'Role', 'select'],
      ['organisation', 'Organisation name', 'text', false],
      ['regNumber', 'FSSAI or registration number', 'text', false],
    ]}
  >
    <Link to="/" className="hover:text-[#14532D] hover:underline">
      Already have an account? Log in
    </Link>
  </Form>
)

const Forgot = () => (
  <Form
    title="Forgot password"
    subtitle="Enter your email and we will send you a reset link"
    button="Send reset link"
    fields={[['email', 'Email', 'email']]}
    onSend={v => api('/auth/forgot', v)}
  >
    <Link to="/" className="hover:text-[#14532D] hover:underline">
      Back to login
    </Link>
  </Form>
)

function Reset() {
  const [q] = useSearchParams()
  return (
    <Form
      title="Set a new password"
      subtitle="Choose a new password for your account"
      button="Change password"
      fields={[['password', 'New password', 'password']]}
      onSend={v => api('/auth/reset', { ...v, token: q.get('token') })}
    >
      <Link to="/" className="hover:text-[#14532D] hover:underline">
        Go to login
      </Link>
    </Form>
  )
}

function Home() {
  const go = useNavigate()
  const me = user()
  if (!me) return <Navigate to="/" />
  return (
    <Dashboard
      me={me}
      api={api}
      logout={() => {
        localStorage.removeItem('user')
        go('/')
      }}
    />
  )
}

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot" element={<Forgot />} />
      <Route path="/reset" element={<Reset />} />
      <Route path="/dashboard" element={<Home />} />
    </Routes>
  </BrowserRouter>
)
