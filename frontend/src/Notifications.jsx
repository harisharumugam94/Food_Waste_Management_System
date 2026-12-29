import React, { useEffect, useRef, useState } from 'react'
import { Bell, CheckCheck } from 'lucide-react'

export default function Notifications({ me, api }) {
  const storeKey = `notes-${me.role}-${me.name}`
  // History is saved in this browser: [{ id, text, read }]
  const [history, setHistory] = useState(() => JSON.parse(localStorage.getItem(storeKey) || '[]'))
  const [open, setOpen] = useState(false)
  const [fresh, setFresh] = useState([]) // ids to keep highlighted while the list is open
  const boxRef = useRef(null)

  useEffect(() => {
    const load = () =>
      api('/notifications')
        .then(notes =>
          setHistory(old => {
            const added = notes.filter(n => !old.some(o => o.id === n.id))
            return added.length ? [...added, ...old].slice(0, 50) : old // newest first
          })
        )
        .catch(() => {})
    load()
    const timer = setInterval(load, 10000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => localStorage.setItem(storeKey, JSON.stringify(history)), [history])

  useEffect(() => {
    if (!open) return
    const handleClick = e => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [open])

  const unread = history.filter(n => !n.read)
  const visible = history.filter(n => !n.id.startsWith('new') || !n.read || fresh.includes(n.id))

  const toggle = () => {
    if (!open) {
      setFresh(unread.map(n => n.id))
      setHistory(history.map(n => ({ ...n, read: true })))
    }
    setOpen(!open)
  }

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-label="Notifications"
        className={`relative inline-flex h-10 w-10 items-center justify-center rounded-[10px] border transition-all duration-200 ${
          open
            ? 'border-green-200 bg-[#DCFCE7] text-[#14532D]'
            : 'border-slate-200 bg-white text-slate-600 hover:border-green-200 hover:bg-green-50 hover:text-[#14532D]'
        }`}
      >
        <Bell className="h-[18px] w-[18px]" />
        {unread.length > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#DC2626] px-1 text-[10px] font-bold text-white ring-2 ring-white">
            {unread.length > 9 ? '9+' : unread.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-50 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-[14px] border border-slate-200 bg-white shadow-pop animate-fade-in">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <h3 className="font-display text-sm font-semibold text-[#14532D]">Notifications</h3>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
              <CheckCheck className="h-3.5 w-3.5 text-[#16A34A]" />
              All caught up
            </span>
          </div>

          <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
            {visible.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <Bell className="mx-auto mb-2 h-6 w-6 text-slate-300" />
                <p className="text-sm font-medium text-slate-600">No notifications yet</p>
                <p className="text-xs text-slate-400">Updates on donations &amp; pickups appear here.</p>
              </div>
            ) : (
              visible.map(n => {
                const isNew = !n.read || fresh.includes(n.id)
                return (
                  <div
                    key={n.id}
                    className={`flex items-start gap-2.5 px-4 py-3 text-sm transition-colors ${
                      isNew ? 'bg-[#DCFCE7]/40' : 'bg-white hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                        isNew ? 'bg-[#22C55E]' : 'bg-slate-200'
                      }`}
                    />
                    <p className={isNew ? 'font-semibold text-slate-900' : 'text-slate-600'}>
                      {n.text}
                    </p>
                  </div>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}
