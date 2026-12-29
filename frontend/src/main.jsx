import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import './index.css'
import Dashboard from './Dashboard.jsx'

const user = () => JSON.parse(localStorage.getItem('user') || 'null')
async function api(path, body) {
  const t = user()?.token
  const res = await fetch('/api' + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', ...(t && { Authorization: 'Bearer ' + t }) },
    body: body && JSON.stringify(body)
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.message || 'Request failed. Please log in again.')
  return data
}

function Form({ title, fields, button, onSend, children }) {
  const [values, setValues] = useState({})
  const [msg, setMsg] = useState('')
  const set = e => setValues({ ...values, [e.target.name]: e.target.value })
  const send = async e => {
    e.preventDefault()
    try { setMsg((await onSend(values))?.message || '') } catch (err) { setMsg(err.message) }
  }
  return (
    <form className="box" onSubmit={send}>
      <h1 className="text-2xl font-bold">{title}</h1>
      {fields.map(([name, label, type = 'text', required = true]) => type === 'select' ? (
        <select key={name} name={name} className="field" required onChange={set} defaultValue="">
          <option value="" disabled>{label} *</option>
          {['DONOR', 'NGO', 'VOLUNTEER'].map(r => <option key={r}>{r}</option>)}
        </select>
      ) : (
        <input key={name} name={name} type={type} className="field" required={required}
          placeholder={label + (required ? ' *' : '')} onChange={set} />
      ))}
      <button className="btn">{button}</button>
      {msg && <p role="status" className="mt-3">{msg}</p>}
      <div className="mt-4 flex justify-between underline">{children}</div>
    </form>
  )
}

function Login() {
  const go = useNavigate()
  return (
    <Form title="Log in to FoodBridge" button="Log in"
      fields={[['identifier', 'Email or phone number'], ['password', 'Password', 'password']]}
      onSend={async v => { localStorage.setItem('user', JSON.stringify(await api('/auth/login', v))); go('/dashboard') }}>
      <Link to="/register">Register</Link><Link to="/forgot">Forgot password?</Link>
    </Form>
  )
}

const Register = () => (
  <Form title="Create your account" button="Register" onSend={v => api('/auth/register', v)}
    fields={[['name', 'Name'], ['phone', 'Phone number', 'tel'], ['address', 'Address'], ['email', 'Email', 'email'],
      ['password', 'Password', 'password'], ['role', 'Role', 'select'],
      ['organisation', 'Organisation name', 'text', false], ['regNumber', 'FSSAI or registration number', 'text', false]]}>
    <Link to="/">Back to login</Link>
  </Form>
)

const Forgot = () => (
  <Form title="Forgot password" button="Send reset link" fields={[['email', 'Email', 'email']]}
    onSend={v => api('/auth/forgot', v)}><Link to="/">Back to login</Link></Form>
)

function Reset() {
  const [q] = useSearchParams()
  return (
    <Form title="Set a new password" button="Change password" fields={[['password', 'New password', 'password']]}
      onSend={v => api('/auth/reset', { ...v, token: q.get('token') })}><Link to="/">Go to login</Link></Form>
  )
}

function Home() {
  const go = useNavigate()
  const me = user()
  if (!me) return <Navigate to="/" />
  return <Dashboard me={me} api={api} logout={() => { localStorage.removeItem('user'); go('/') }} />
}

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <main className="px-4">
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot" element={<Forgot />} />
        <Route path="/reset" element={<Reset />} />
        <Route path="/dashboard" element={<Home />} />
      </Routes>
    </main>
  </BrowserRouter>
)
