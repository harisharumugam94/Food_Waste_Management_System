import React, { useEffect, useState } from 'react'

// A list of names and numbers, each with a bar showing its size
function Bars({ title, rows }) {
  const max = Math.max(1, ...rows.map(r => r[1]))
  return (
    <div className="mt-4">
      <h3 className="font-semibold">{title}</h3>
      {rows.length === 0 && <p className="text-sm">No data yet.</p>}
      {rows.map(([name, value]) => (
        <div key={name} className="mt-2 text-sm">
          <div className="flex justify-between"><span>{name}</span><b>{value}</b></div>
          <div className="h-2 rounded bg-green-100">
            <div className="h-2 rounded bg-green-700" style={{ width: `${(value / max) * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function Reports({ api }) {
  const [data, setData] = useState(null)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    const load = () => api('/admin/reports').then(d => { setData(d); setMsg('') }).catch(e => setMsg(e.message))
    load()
    const timer = setInterval(load, 10000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="mt-5">
      <h2 className="font-bold">Reports</h2>
      {msg && <p role="status" className="text-red-700">{msg}</p>}
      {data && <>
        <p className="mt-2">People served: <b>{data.peopleServed}</b>. Completed deliveries: <b>{data.deliveries}</b>.</p>
        <Bars title="Food saved (by unit)" rows={Object.entries(data.saved)} />
        <Bars title="Donations" rows={Object.entries(data.donations)} />
        <Bars title="Requests by status" rows={Object.entries(data.distribution)} />
        <Bars title="Top donors (quantity delivered)" rows={data.topDonors.map(d => [d.name, d.quantity])} />
      </>}
    </div>
  )
}
