import React, { useEffect, useState } from 'react'
import {
  Ban,
  CheckCircle2,
  MessageSquare,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  Users,
  UtensilsCrossed,
} from 'lucide-react'
import { Alert, Badge, EmptyState, ExpiryBadge, SectionHeader } from './ui.jsx'

// Loads a list and refreshes it every 10 seconds
function useList(api, path, setMsg) {
  const [list, setList] = useState([])
  const load = () =>
    api(path)
      .then(setList)
      .catch(e => setMsg({ text: e.message, type: 'error' }))
  useEffect(() => {
    load()
    const t = setInterval(load, 10000)
    return () => clearInterval(t)
  }, [])
  return [list, load]
}

export function AdminPanel({ api, section = 'all' }) {
  const [msg, setMsg] = useState({ text: '', type: 'success' })
  const [search, setSearch] = useState('')
  const [users, loadUsers] = useList(api, '/admin/users', setMsg)
  const [foods, loadFoods] = useList(api, '/admin/foods', setMsg)
  const [complaints, loadComplaints] = useList(api, '/admin/complaints', setMsg)

  const send = async (path, body = {}) => {
    try {
      await api(path, body)
      setMsg({ text: 'Changes saved', type: 'success' })
      loadUsers()
      loadFoods()
      loadComplaints()
    } catch (e) {
      setMsg({ text: e.message, type: 'error' })
    }
  }

  const found = users.filter(u =>
    `${u.name} ${u.email} ${u.phone} ${u.role}`.toLowerCase().includes(search.toLowerCase())
  )

  const showUsers = section === 'all' || section === 'users'
  const showFoods = section === 'all' || section === 'donations'
  const showComplaints = section === 'all' || section === 'complaints'

  return (
    <div className="space-y-8 animate-fade-in">
      {msg.text && <Alert type={msg.type}>{msg.text}</Alert>}

      {showUsers && (
        <section>
          <SectionHeader
            title="User Management"
            subtitle={`${users.length} registered accounts across all roles`}
          />

          <div className="card mb-4 p-3.5">
            <div className="relative max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                className="field pl-9"
                placeholder="Search by name, email, phone or role..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>

          {found.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No users match your search"
              description="Try another name, email address, phone number, or role."
            />
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Contact</th>
                    <th>Status</th>
                    <th className="text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {found.map(u => (
                    <tr key={u.id}>
                      <td className="font-semibold text-slate-900">{u.name}</td>
                      <td>
                        <Badge status={u.role} />
                      </td>
                      <td>
                        <p className="text-slate-700">{u.email}</p>
                        <p className="text-xs text-slate-400">{u.phone}</p>
                      </td>
                      <td>
                        <Badge status={u.status} />
                      </td>
                      <td className="text-right">
                        {(u.status === 'APPROVED' || u.status === 'BLOCKED') && (
                          <button
                            type="button"
                            onClick={() => send(`/admin/users/${u.id}/block`)}
                            className={
                              u.status === 'BLOCKED'
                                ? 'btn-secondary !px-3 !py-1.5 !text-xs'
                                : 'btn-danger !px-3 !py-1.5 !text-xs'
                            }
                          >
                            {u.status === 'BLOCKED' ? (
                              <>
                                <ShieldCheck className="h-3.5 w-3.5 text-[#16A34A]" />
                                Unblock
                              </>
                            ) : (
                              <>
                                <Ban className="h-3.5 w-3.5" />
                                Block
                              </>
                            )}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {showFoods && (
        <section>
          <SectionHeader
            title="All Donations"
            subtitle={`${foods.length} food listings currently tracked`}
          />

          {foods.length === 0 ? (
            <EmptyState
              icon={UtensilsCrossed}
              title="No donations found"
              description="Food listings created by donors will appear here for moderation."
            />
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Food Item</th>
                    <th>Donor</th>
                    <th>Quantity</th>
                    <th>Expiry</th>
                    <th className="text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {foods.map(f => (
                    <tr key={f.id}>
                      <td className="font-semibold text-slate-900">{f.name}</td>
                      <td>{f.donorName}</td>
                      <td>
                        <span className="rounded-lg bg-[#DCFCE7] px-2.5 py-1 text-xs font-bold text-[#14532D]">
                          {f.quantity} {f.unit}
                        </span>
                      </td>
                      <td>
                        <ExpiryBadge expiry={f.expiry} />
                      </td>
                      <td className="text-right">
                        <button
                          type="button"
                          className="btn-danger !px-3 !py-1.5 !text-xs"
                          onClick={() =>
                            window.confirm('Remove this donation?') &&
                            send(`/admin/foods/${f.id}/remove`)
                          }
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {showComplaints && (
        <section>
          <SectionHeader
            title="Complaints & Support Tickets"
            subtitle="Respond to questions and issues from users"
          />

          {complaints.length === 0 ? (
            <EmptyState
              icon={MessageSquare}
              title="No complaints right now"
              description="All clear! User questions and support requests appear here."
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {complaints.map(c => (
                <article key={c.id} className="card flex flex-col gap-3 p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#14532D]">{c.name}</span>
                      <Badge status={c.role} />
                    </div>
                    <Badge status={c.reply ? 'RESOLVED' : 'WAITING'}>
                      {c.reply ? 'Replied' : 'Needs reply'}
                    </Badge>
                  </div>

                  <p className="rounded-[10px] bg-slate-50 p-3 text-sm text-slate-700">
                    {c.message}
                  </p>

                  {c.reply ? (
                    <div className="flex items-start gap-2 rounded-[10px] bg-[#DCFCE7]/50 p-3 text-sm text-[#14532D]">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
                      <div>
                        <span className="font-semibold">Your reply: </span>
                        {c.reply}
                      </div>
                    </div>
                  ) : (
                    <form
                      className="mt-auto flex flex-col gap-2 sm:flex-row"
                      onSubmit={e => {
                        e.preventDefault()
                        send('/admin/complaints/' + c.id, { reply: e.target.reply.value })
                      }}
                    >
                      <input
                        name="reply"
                        required
                        maxLength="250"
                        className="field flex-1"
                        placeholder="Write a helpful reply..."
                      />
                      <button className="btn shrink-0">
                        <Send className="h-4 w-4" />
                        Send reply
                      </button>
                    </form>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  )
}

export function Support({ api }) {
  const [msg, setMsg] = useState({ text: '', type: 'success' })
  const [list, load] = useList(api, '/complaints', setMsg)

  const submit = async e => {
    e.preventDefault()
    const form = e.target
    try {
      await api('/complaints', { message: form.message.value })
      form.reset()
      setMsg({ text: 'Your message has been sent to the admin team.', type: 'success' })
      load()
    } catch (err) {
      setMsg({ text: err.message, type: 'error' })
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <SectionHeader
        title="Help & Support"
        subtitle="Send a question or report an issue directly to our admins"
      />

      {msg.text && <Alert type={msg.type}>{msg.text}</Alert>}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
        <form onSubmit={submit} className="card h-fit space-y-4 p-5 lg:col-span-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#14532D]">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-semibold text-[#14532D]">New Ticket</h3>
              <p className="text-xs text-slate-500">We usually reply quickly</p>
            </div>
          </div>

          <div>
            <label className="label">Your message *</label>
            <textarea
              name="message"
              required
              maxLength="1000"
              rows={4}
              className="field resize-none"
              placeholder="Describe your question or issue..."
            />
          </div>

          <button className="btn w-full">
            <Send className="h-4 w-4" />
            Send message
          </button>
        </form>

        <div className="space-y-3 lg:col-span-3">
          {list.length === 0 ? (
            <EmptyState
              icon={MessageSquare}
              title="No support tickets yet"
              description="Messages you send and replies from admins will appear here."
            />
          ) : (
            list.map(c => (
              <div key={c.id} className="card space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm text-slate-700">{c.message}</p>
                  <Badge status={c.reply ? 'RESOLVED' : 'WAITING'}>
                    {c.reply ? 'Replied' : 'Waiting'}
                  </Badge>
                </div>
                {c.reply ? (
                  <div className="flex items-start gap-2 rounded-[10px] bg-[#DCFCE7]/50 p-3 text-sm text-[#14532D]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
                    <p>
                      <span className="font-semibold">Admin: </span>
                      {c.reply}
                    </p>
                  </div>
                ) : (
                  <p className="text-xs font-medium text-amber-700">Waiting for admin reply...</p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
