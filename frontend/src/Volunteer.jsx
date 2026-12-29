import React, { useEffect, useRef, useState } from 'react'

const link = 'mr-4 font-semibold text-green-700 underline'

export default function Volunteer({ api }) {
  const [data, setData] = useState({ available: false, tasks: [] })
  const [msg, setMsg] = useState({}) // { id, text, error }: which card shows the message
  const where = useRef('') // the volunteer's position, sent to the server
  const load = () => api('/volunteer' + where.current).then(setData).catch(e => setMsg({ id: 'top', text: e.message, error: true }))
  useEffect(() => { load(); const t = setInterval(load, 10000); return () => clearInterval(t) }, [])

  // Read the location once each time the volunteer switches ON
  useEffect(() => {
    if (!data.available) { where.current = ''; return }
    navigator.geolocation.getCurrentPosition(
      p => { where.current = `?lat=${p.coords.latitude}&lng=${p.coords.longitude}`; load() },
      () => setMsg({ id: 'top', text: 'Location is off, so distance is not shown', error: true }))
  }, [data.available])

  const send = async (id, path, body = {}, done = 'Saved') => {
    try { await api('/volunteer/' + path, body); setMsg({ id, text: done }); load() }
    catch (e) { setMsg({ id, text: e.message, error: true }) }
  }

  const message = id => msg.id === id &&
    <p role="status" className={'text-sm font-semibold ' + (msg.error ? 'text-red-700' : 'text-green-700')}>{msg.text}</p>

  const codeForm = (t, action, label, done) => (
    <form className="my-2" onSubmit={e => { e.preventDefault(); send(t.id, `${t.id}/${action}`, { code: e.target.code.value }, done) }}>
      <div className="flex gap-2">
        <input name="code" required maxLength="4" placeholder="4-digit code" className="w-32 rounded-lg border border-green-300 p-2" />
        <button className={link}>{label}</button>
      </div>
      {message(t.id)}
    </form>
  )

  return (
    <div className="mt-5">
      <button className="btn" onClick={() => send('top', 'switch')}>You are {data.available ? 'ON' : 'OFF'} (tap to change)</button>
      {message('top')}
      <h2 className="mt-5 font-bold">Delivery tasks</h2>
      {data.tasks.map(t => {
        const hasForm = t.mine && (t.status === 'APPROVED' || (t.status === 'PICKED_UP' && !t.dropped))
        return (
          <div key={t.id} className="mt-3 rounded-lg border border-green-200 p-3">
            <p><b>{t.food}</b>, {t.quantity}: {t.status}</p>
            <p className="text-sm">From {t.donor}. {t.km != null && `${t.km} km away. `}Best before {new Date(t.expiry).toLocaleString()}</p>
            {t.mine && <p className="text-sm">Pick up: {t.pickup} (<a className="underline" href={t.map} target="_blank" rel="noreferrer">map</a>). Drop: {t.drop}{t.dropMap && <> (<a className="underline" href={t.dropMap} target="_blank" rel="noreferrer">map</a>)</>}</p>}
            {!t.mine && <button className={link} onClick={() => send(t.id, t.id + '/accept', {}, 'Task accepted')}>Accept task</button>}
            {t.mine && t.status === 'APPROVED' && <>
              {codeForm(t, 'pickup', 'Confirm pickup', 'Pickup confirmed')}
              <button className={link} onClick={() => send(t.id, t.id + '/cancel', {}, 'Task cancelled')}>Cancel task</button>
              <button className="font-semibold text-red-700 underline" onClick={() => { const reason = window.prompt('What is wrong with the food?'); if (reason) send(t.id, t.id + '/spoiled', { reason }, 'Reported') }}>Food is spoiled</button>
            </>}
            {t.mine && t.status === 'PICKED_UP' && (t.dropped ? <p>Waiting for the NGO to confirm.</p> : codeForm(t, 'drop', 'Confirm delivery', 'Delivery confirmed'))}
            {!hasForm && message(t.id)}
          </div>
        )
      })}
    </div>
  )
}
