import React, { useEffect, useState } from 'react'

const card = 'mt-2 rounded-lg border border-green-200 p-3 text-sm'
const link = 'font-semibold underline'

// Loads a list and refreshes it every 10 seconds
function useList(api, path, setMsg) {
  const [list, setList] = useState([])
  const load = () => api(path).then(setList).catch(e => setMsg(e.message))
  useEffect(() => { load(); const t = setInterval(load, 10000); return () => clearInterval(t) }, [])
  return [list, load]
}

export function AdminPanel({ api }) {
  const [msg, setMsg] = useState('')
  const [search, setSearch] = useState('')
  const [users, loadUsers] = useList(api, '/admin/users', setMsg)
  const [foods, loadFoods] = useList(api, '/admin/foods', setMsg)
  const [complaints, loadComplaints] = useList(api, '/admin/complaints', setMsg)

  const send = async (path, body = {}) => {
    try { await api(path, body); setMsg('Saved'); loadUsers(); loadFoods(); loadComplaints() }
    catch (e) { setMsg(e.message) }
  }

  const found = users.filter(u => `${u.name} ${u.email} ${u.phone} ${u.role}`.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="mt-5">
      {msg && <p role="status" className="font-semibold">{msg}</p>}

      <h2 className="font-bold">Users</h2>
      <input className="field" placeholder="Search name, email, phone or role" onChange={e => setSearch(e.target.value)} />
      {found.map(u => (
        <div key={u.id} className={card}>
          <p><b>{u.name}</b> ({u.role}): {u.status}</p>
          <p>{u.email}, {u.phone}</p>
          {(u.status === 'APPROVED' || u.status === 'BLOCKED') && (
            <button className={link} onClick={() => send(`/admin/users/${u.id}/block`)}>
              {u.status === 'BLOCKED' ? 'Unblock' : 'Block'}
            </button>
          )}
        </div>
      ))}

      <h2 className="mt-5 font-bold">Donations</h2>
      {foods.map(f => (
        <div key={f.id} className={card}>
          <p><b>{f.name}</b> from {f.donorName}: {f.quantity} {f.unit}</p>
          <p>Best before {new Date(f.expiry).toLocaleString()}</p>
          <button className={link + ' text-red-700'} onClick={() => window.confirm('Remove this donation?') && send(`/admin/foods/${f.id}/remove`)}>Remove</button>
        </div>
      ))}

      <h2 className="mt-5 font-bold">Complaints</h2>
      {complaints.map(c => (
        <div key={c.id} className={card}>
          <p><b>{c.name}</b> ({c.role}): {c.message}</p>
          {c.reply ? <p>Reply: {c.reply}</p> : (
            <form onSubmit={e => { e.preventDefault(); send('/admin/complaints/' + c.id, { reply: e.target.reply.value }) }}>
              <input name="reply" required maxLength="250" className="field" placeholder="Write a reply" />
              <button className={link}>Send reply</button>
            </form>
          )}
        </div>
      ))}
    </div>
  )
}

export function Support({ api }) {
  const [msg, setMsg] = useState('')
  const [list, load] = useList(api, '/complaints', setMsg)

  const submit = async e => {
    e.preventDefault()
    const form = e.target
    try { await api('/complaints', { message: form.message.value }); form.reset(); setMsg('Sent'); load() }
    catch (err) { setMsg(err.message) }
  }

  return (
    <details className="mt-5">
      <summary className="cursor-pointer font-semibold">Help and support</summary>
      <form onSubmit={submit}>
        <textarea name="message" required maxLength="1000" className="field" placeholder="Your question or complaint" />
        <button className="btn">Send</button>
      </form>
      {msg && <p role="status">{msg}</p>}
      {list.map(c => (
        <div key={c.id} className={card}>
          <p>{c.message}</p>
          <p className="font-semibold">{c.reply ? 'Admin: ' + c.reply : 'Waiting for reply'}</p>
        </div>
      ))}
    </details>
  )
}
