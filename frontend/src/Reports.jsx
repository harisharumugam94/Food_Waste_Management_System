import React, { useEffect, useState } from 'react'
import { Award, BarChart3, CheckCircle2, Package, Users } from 'lucide-react'
import { Alert, SectionHeader } from './ui.jsx'

// Horizontal bar chart card matching the Eco Green / Orange / Blue palette
function Bars({ title, icon: Icon = BarChart3, rows, barColor = '#22C55E', trackColor = '#DCFCE7' }) {
  const max = Math.max(1, ...rows.map(r => r[1]))
  return (
    <div className="card p-5">
      <div className="mb-4 flex items-center gap-2.5">
        <div
          className="flex h-9 w-9 items-center justify-center rounded-xl"
          style={{ backgroundColor: trackColor, color: barColor === '#22C55E' ? '#14532D' : barColor }}
        >
          <Icon className="h-4 w-4" />
        </div>
        <h3 className="font-display text-base font-semibold text-[#14532D]">{title}</h3>
      </div>

      {rows.length === 0 ? (
        <p className="py-4 text-sm text-slate-400">No data recorded yet.</p>
      ) : (
        <div className="space-y-3.5">
          {rows.map(([name, value]) => (
            <div key={name}>
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className="font-medium capitalize text-slate-700">
                  {String(name).replace(/_/g, ' ')}
                </span>
                <span className="font-display font-bold text-[#14532D]">{value}</span>
              </div>
              <div
                className="h-2.5 w-full overflow-hidden rounded-full"
                style={{ backgroundColor: trackColor }}
              >
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.max(4, (value / max) * 100)}%`, backgroundColor: barColor }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function Reports({ api }) {
  const [data, setData] = useState(null)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    const load = () =>
      api('/admin/reports')
        .then(d => {
          setData(d)
          setMsg('')
        })
        .catch(e => setMsg(e.message))
    load()
    const timer = setInterval(load, 10000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="space-y-5 animate-fade-in">
      <SectionHeader
        title="Impact & Analytics"
        subtitle="Track food rescued, deliveries completed, and top contributors"
      />

      {msg && <Alert type="error">{msg}</Alert>}

      {!data ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[0, 1, 2, 3].map(i => (
            <div key={i} className="card h-44 animate-pulse p-5" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="card card-hover flex items-center justify-between p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Total People Served
                </p>
                <p className="mt-1.5 font-display text-3xl font-bold text-[#14532D]">
                  {data.peopleServed}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DCFCE7] text-[#14532D]">
                <Users className="h-6 w-6" />
              </div>
            </div>

            <div className="card card-hover flex items-center justify-between p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Completed Deliveries
                </p>
                <p className="mt-1.5 font-display text-3xl font-bold text-[#14532D]">
                  {data.deliveries}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-[#2563EB]">
                <CheckCircle2 className="h-6 w-6" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <Bars
              title="Food Saved (by unit)"
              icon={Package}
              rows={Object.entries(data.saved || {})}
              barColor="#22C55E"
              trackColor="#DCFCE7"
            />
            <Bars
              title="Donations Overview"
              icon={BarChart3}
              rows={Object.entries(data.donations || {})}
              barColor="#16A34A"
              trackColor="#DCFCE7"
            />
            <Bars
              title="Requests by Status"
              icon={BarChart3}
              rows={Object.entries(data.distribution || {})}
              barColor="#F59E0B"
              trackColor="#FEF3C7"
            />
            <Bars
              title="Top Donors (quantity delivered)"
              icon={Award}
              rows={(data.topDonors || []).map(d => [d.name, d.quantity])}
              barColor="#2563EB"
              trackColor="#DBEAFE"
            />
          </div>
        </>
      )}
    </div>
  )
}
