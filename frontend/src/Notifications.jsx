import React, { useEffect, useState } from 'react'

export default function Notifications({ me, api }) {
  const storeKey = `notes-${me.role}-${me.name}`
  // History is saved in this browser: [{ id, text, read }]
  const [history, setHistory] = useState(() => JSON.parse(localStorage.getItem(storeKey) || '[]'))
  const [open, setOpen] = useState(false)
  const [fresh, setFresh] = useState([]) // ids to keep bold while the list is open

  useEffect(() => {
    const load = () => api('/notifications').then(notes => setHistory(old => {
      const added = notes.filter(n => !old.some(o => o.id === n.id))
      return added.length ? [...added, ...old].slice(0, 50) : old // newest first
    })).catch(() => {})
    load()
    const timer = setInterval(load, 10000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => localStorage.setItem(storeKey, JSON.stringify(history)), [history])

  const unread = history.filter(n => !n.read)

  const toggle = () => {
    if (!open) {
      setFresh(unread.map(n => n.id))
      setHistory(history.map(n => ({ ...n, read: true })))
    }
    setOpen(!open)
  }

  return (
    <div className="mt-3">
      <button className="font-semibold" onClick={toggle}>
        🔔 Notifications
        {unread.length > 0 && <span className="ml-2 rounded-full bg-red-600 px-2 text-sm text-white">{unread.length}</span>}
      </button>
      {open && (
        <div className="mt-2 max-h-60 overflow-y-auto rounded-lg border border-green-200 p-3 text-sm">
          {history.length === 0 && <p>No notifications yet.</p>}
          {history.filter(n => !n.id.startsWith('new') || !n.read || fresh.includes(n.id)).map(n => (
            <p key={n.id} className={!n.read || fresh.includes(n.id) ? 'py-1 font-bold' : 'py-1'}>{n.text}</p>
          ))}
        </div>
      )}
    </div>
  )
}
