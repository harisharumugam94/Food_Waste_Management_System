import React, { useEffect, useRef, useState } from 'react'
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ExternalLink,
  MapPin,
  Navigation,
  Power,
  ShieldCheck,
  Truck,
  XCircle,
} from 'lucide-react'
import { Alert, Badge, EmptyState, ExpiryBadge, SectionHeader } from './ui.jsx'

function ProgressTimeline({ task }) {
  const step = !task.mine
    ? 0
    : task.status === 'APPROVED'
      ? 1
      : task.status === 'PICKED_UP' && !task.dropped
        ? 2
        : task.dropped
          ? 3
          : 4
  const steps = ['Accepted', 'Picked up', 'Dropped', 'Confirmed']

  return (
    <div className="mt-4 flex items-center justify-between gap-1">
      {steps.map((label, idx) => {
        const done = idx < step
        const current = idx === step - 1
        return (
          <React.Fragment key={label}>
            <div className="flex flex-col items-center gap-1">
              <div
                className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold transition-colors ${
                  done
                    ? 'bg-[#22C55E] text-white'
                    : current
                      ? 'bg-[#DCFCE7] text-[#14532D] ring-2 ring-[#22C55E]'
                      : 'bg-slate-100 text-slate-400'
                }`}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : idx + 1}
              </div>
              <span className={`text-[10px] font-semibold ${done ? 'text-[#14532D]' : 'text-slate-400'}`}>
                {label}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <div
                className={`mb-4 h-0.5 flex-1 rounded-full ${
                  idx < step - 1 ? 'bg-[#22C55E]' : 'bg-slate-200'
                }`}
              />
            )}
          </React.Fragment>
        )
      })}
    </div>
  )
}

export default function Volunteer({ api }) {
  const [data, setData] = useState({ available: false, tasks: [] })
  const [msg, setMsg] = useState({}) // { id, text, error }: which card shows the message
  const where = useRef('') // the volunteer's position, sent to the server

  const load = () =>
    api('/volunteer' + where.current)
      .then(setData)
      .catch(e => setMsg({ id: 'top', text: e.message, error: true }))

  useEffect(() => {
    load()
    const t = setInterval(load, 10000)
    return () => clearInterval(t)
  }, [])

  // Read the location once each time the volunteer switches ON
  useEffect(() => {
    if (!data.available) {
      where.current = ''
      return
    }
    navigator.geolocation.getCurrentPosition(
      p => {
        where.current = `?lat=${p.coords.latitude}&lng=${p.coords.longitude}`
        load()
      },
      () => setMsg({ id: 'top', text: 'Location is off, so distance is not shown', error: true })
    )
  }, [data.available])

  const send = async (id, path, body = {}, done = 'Saved') => {
    try {
      await api('/volunteer/' + path, body)
      setMsg({ id, text: done, error: false })
      load()
    } catch (e) {
      setMsg({ id, text: e.message, error: true })
    }
  }

  const message = id =>
    msg.id === id && (
      <Alert type={msg.error ? 'error' : 'success'} className="mt-3">
        {msg.text}
      </Alert>
    )

  const codeForm = (t, action, label, done) => (
    <form
      className="mt-3 rounded-[10px] border border-green-200 bg-[#DCFCE7]/40 p-3"
      onSubmit={e => {
        e.preventDefault()
        send(t.id, `${t.id}/${action}`, { code: e.target.code.value }, done)
      }}
    >
      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#14532D]">
        <ShieldCheck className="h-3.5 w-3.5 text-[#16A34A]" />
        Enter 4-digit verification code
      </label>
      <div className="flex flex-wrap gap-2">
        <input
          name="code"
          required
          maxLength="4"
          placeholder="0000"
          className="field !w-32 text-center font-mono text-base font-bold tracking-widest"
        />
        <button className="btn flex-1 sm:flex-none">{label}</button>
      </div>
      {message(t.id)}
    </form>
  )

  const myTasks = data.tasks.filter(t => t.mine)
  const openTasks = data.tasks.filter(t => !t.mine)

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Availability Banner */}
      <div
        className={`card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between ${
          data.available ? 'border-green-200 bg-[#DCFCE7]/40' : ''
        }`}
      >
        <div className="flex items-start gap-3.5">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
              data.available ? 'bg-[#22C55E] text-white' : 'bg-slate-100 text-slate-500'
            }`}
          >
            <Power className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display text-base font-semibold text-[#14532D]">
                Delivery Availability
              </h3>
              <Badge status={data.available ? 'ON' : 'OFF'}>
                {data.available ? 'Online' : 'Offline'}
              </Badge>
            </div>
            <p className="mt-0.5 text-sm text-slate-600">
              {data.available
                ? 'You are receiving nearby pickup and delivery requests.'
                : 'Switch online to share your location and accept delivery tasks.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => send('top', 'switch')}
          className={data.available ? 'btn-secondary shrink-0' : 'btn shrink-0'}
        >
          <Power className="h-4 w-4" />
          {data.available ? 'Go Offline' : 'Go Online'}
        </button>
      </div>

      {message('top')}

      {/* Active Assigned Tasks */}
      {myTasks.length > 0 && (
        <div>
          <SectionHeader
            title="My Active Deliveries"
            subtitle="Complete pickups and drop-offs with OTP confirmation"
          />
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {myTasks.map(t => {
              const hasForm =
                t.status === 'APPROVED' || (t.status === 'PICKED_UP' && !t.dropped)
              return (
                <article key={t.id} className="card border-green-200 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-base font-semibold text-[#14532D]">
                        {t.food}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {t.quantity} · From <b className="text-slate-700">{t.donor}</b>
                        {t.km != null && ` · ${t.km} km away`}
                      </p>
                    </div>
                    <Badge status={t.status} />
                  </div>

                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    <ExpiryBadge expiry={t.expiry} />
                  </div>

                  <ProgressTimeline task={t} />

                  {/* Pickup & Drop Locations */}
                  <div className="mt-4 space-y-2.5 rounded-[10px] bg-slate-50 p-3.5 text-sm">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                            Pickup
                          </p>
                          <p className="text-slate-700">{t.pickup}</p>
                        </div>
                      </div>
                      {t.map && (
                        <a
                          href={t.map}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-[#2563EB] ring-1 ring-slate-200 hover:bg-blue-50"
                        >
                          <Navigation className="h-3 w-3" />
                          Map
                        </a>
                      )}
                    </div>

                    <div className="border-t border-slate-200/70 pt-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2">
                          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
                          <div>
                            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                              Drop-off
                            </p>
                            <p className="text-slate-700">{t.drop}</p>
                          </div>
                        </div>
                        {t.dropMap && (
                          <a
                            href={t.dropMap}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-[#2563EB] ring-1 ring-slate-200 hover:bg-blue-50"
                          >
                            <ExternalLink className="h-3 w-3" />
                            Map
                          </a>
                        )}
                      </div>
                    </div>
                  </div>

                  {t.status === 'APPROVED' && (
                    <>
                      {codeForm(t, 'pickup', 'Confirm pickup', 'Pickup confirmed')}
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          className="btn-secondary flex-1 !py-2 !text-xs"
                          onClick={() => send(t.id, t.id + '/cancel', {}, 'Task cancelled')}
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Cancel task
                        </button>
                        <button
                          type="button"
                          className="btn-orange flex-1 !py-2 !text-xs"
                          onClick={() => {
                            const reason = window.prompt('What is wrong with the food?')
                            if (reason) send(t.id, t.id + '/spoiled', { reason }, 'Reported')
                          }}
                        >
                          <AlertTriangle className="h-3.5 w-3.5" />
                          Food is spoiled
                        </button>
                      </div>
                    </>
                  )}

                  {t.status === 'PICKED_UP' &&
                    (t.dropped ? (
                      <div className="mt-3 flex items-center gap-2 rounded-[10px] bg-blue-50 p-3 text-sm font-medium text-[#2563EB] ring-1 ring-blue-200">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        Delivered! Waiting for the NGO to confirm receipt.
                      </div>
                    ) : (
                      codeForm(t, 'drop', 'Confirm delivery', 'Delivery confirmed')
                    ))}

                  {!hasForm && message(t.id)}
                </article>
              )
            })}
          </div>
        </div>
      )}

      {/* Available Tasks */}
      <div>
        <SectionHeader
          title="Available Delivery Tasks"
          subtitle={`${openTasks.length} ${openTasks.length === 1 ? 'task' : 'tasks'} waiting for a volunteer`}
        />
        {openTasks.length === 0 ? (
          <EmptyState
            icon={Truck}
            title="No available tasks right now"
            description="Keep your availability switched ON and new pickup requests will appear automatically."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {openTasks.map(t => (
              <article key={t.id} className="card card-hover flex flex-col gap-3 p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-semibold text-[#14532D]">
                      {t.food}
                    </h3>
                    <p className="text-xs text-slate-500">
                      From <b className="text-slate-700">{t.donor}</b>
                    </p>
                  </div>
                  <Badge status={t.status} />
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600">
                  <span className="rounded-lg bg-[#DCFCE7] px-2.5 py-1 font-bold text-[#14532D]">
                    {t.quantity}
                  </span>
                  {t.km != null && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1 font-semibold text-[#2563EB]">
                      <Navigation className="h-3 w-3" />
                      {t.km} km away
                    </span>
                  )}
                </div>

                <ExpiryBadge expiry={t.expiry} />

                <div className="mt-auto pt-2">
                  <button
                    type="button"
                    className="btn w-full"
                    onClick={() => send(t.id, t.id + '/accept', {}, 'Task accepted')}
                  >
                    <Truck className="h-4 w-4" />
                    Accept task
                  </button>
                  {message(t.id)}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
