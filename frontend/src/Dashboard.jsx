import React, { useEffect, useState } from 'react'
import {
  BarChart3,
  Camera,
  CheckCircle2,
  ClipboardList,
  Clock,
  KeyRound,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  PlusCircle,
  Settings,
  ShoppingCart,
  Truck,
  UserCheck,
  Users,
  Utensils,
  X,
  XCircle,
} from 'lucide-react'
import { ProfileSettings, StatCards } from './Panels.jsx'
import DonorFoods, { shrink } from './DonorFoods.jsx'
import NgoFoods from './NgoFoods.jsx'
import Volunteer from './Volunteer.jsx'
import { AdminPanel, Support } from './Manage.jsx'
import Notifications from './Notifications.jsx'
import LocationPicker from './LocationPicker.jsx'
import Reports from './Reports.jsx'
import { Alert, Badge, BrandLogo, EmptyState, SectionHeader } from './ui.jsx'

const FOOD = [
  ['name', 'Food name', 'text', 'e.g. Fresh Vegetable Biryani'],
  ['category', 'Category', 'text', 'e.g. Cooked Meal, Bakery'],
  ['type', 'Veg or non-veg', 'text', 'Veg or Non-veg'],
  ['quantity', 'Quantity', 'number', 'e.g. 25'],
  ['unit', 'Unit (plates, kg)', 'text', 'plates / kg / boxes'],
  ['expiry', 'Best before', 'datetime-local', ''],
  ['pickupAddress', 'Pickup address', 'text', 'Full pickup street address'],
  ['phone', 'Contact phone', 'text', '10-digit contact number'],
  ['storage', 'Storage (room, fridge)', 'text', 'Room temp / Refrigerated'],
  ['allergens', 'Allergens (or None)', 'text', 'e.g. Dairy, Nuts, or None'],
]

function AddFood({ onSend }) {
  const [preview, setPreview] = useState('')
  const [busy, setBusy] = useState(false)

  const onFile = async e => {
    const file = e.target.files?.[0]
    if (!file) {
      setPreview('')
      return
    }
    try {
      setPreview(await shrink(file))
    } catch {
      setPreview('')
    }
  }

  const submit = async e => {
    e.preventDefault()
    setBusy(true)
    const form = e.target
    try {
      const data = Object.fromEntries(new FormData(form))
      data.photo = data.photo.size ? await shrink(data.photo) : null
      const ok = await onSend(data)
      if (ok) {
        form.reset()
        setPreview('')
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="card space-y-5 p-6 animate-fade-in">
      <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
        <div className="flex h-24 w-32 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-dashed border-green-300 bg-[#DCFCE7]/40 text-[#14532D]/60">
          {preview ? (
            <img src={preview} alt="Preview" className="h-full w-full object-cover" />
          ) : (
            <Camera className="h-7 w-7" />
          )}
        </div>
        <div>
          <label className="label">Food photo</label>
          <p className="mb-2 text-xs text-slate-500">
            Clear photos help NGOs claim donations faster.
          </p>
          <label className="btn-secondary cursor-pointer !py-1.5 !text-xs">
            <Camera className="h-3.5 w-3.5" />
            {preview ? 'Change photo' : 'Upload photo'}
            <input name="photo" type="file" accept="image/*" className="hidden" onChange={onFile} />
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {FOOD.map(([name, label, type = 'text', placeholder]) => (
          <div key={name} className={name === 'pickupAddress' ? 'sm:col-span-2' : ''}>
            <label className="label">{label} *</label>
            <input
              name={name}
              type={type}
              min={type === 'number' ? '1' : undefined}
              required
              placeholder={placeholder}
              className="field"
            />
          </div>
        ))}
      </div>

      <LocationPicker name="mapLink" label="Pickup location *" />

      <div className="flex justify-end border-t border-slate-100 pt-4">
        <button className="btn w-full sm:w-auto sm:px-8" disabled={busy}>
          <PlusCircle className="h-4 w-4" />
          {busy ? 'Posting...' : 'Post food donation'}
        </button>
      </div>
    </form>
  )
}

function getNavItems(role, counts) {
  if (role === 'DONOR') {
    return [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
      { id: 'add', label: 'Add Donation', icon: PlusCircle },
      { id: 'donations', label: 'My Donations', icon: Utensils },
      { id: 'requests', label: 'Requests', icon: ClipboardList, badge: counts.pendingReq },
      { id: 'support', label: 'Help & Support', icon: LifeBuoy },
      { id: 'settings', label: 'Profile & Security', icon: Settings },
    ]
  }
  if (role === 'NGO') {
    return [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
      { id: 'browse', label: 'Browse Food', icon: Utensils },
      { id: 'cart', label: 'My Cart', icon: ShoppingCart, badge: counts.cart },
      { id: 'requests', label: 'My Requests', icon: ClipboardList },
      { id: 'support', label: 'Help & Support', icon: LifeBuoy },
      { id: 'settings', label: 'Profile & Security', icon: Settings },
    ]
  }
  if (role === 'VOLUNTEER') {
    return [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
      { id: 'tasks', label: 'Delivery Tasks', icon: Truck },
      { id: 'support', label: 'Help & Support', icon: LifeBuoy },
      { id: 'settings', label: 'Profile & Security', icon: Settings },
    ]
  }
  return [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'approvals', label: 'Approvals', icon: UserCheck, badge: counts.approvals },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'donations', label: 'Donations', icon: Package },
    { id: 'complaints', label: 'Complaints', icon: MessageSquare },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
  ]
}

export default function Dashboard({ me, api, logout }) {
  const [list, setList] = useState([])
  const [codes, setCodes] = useState([])
  const [msg, setMsg] = useState({ text: '', type: 'success' })
  const [tab, setTab] = useState('overview')
  const [menuOpen, setMenuOpen] = useState(false)
  const [cartCount, setCartCount] = useState(() => Object.keys(JSON.parse(localStorage.getItem('cart') || '{}')).length)

  const admin = me.role === 'ADMIN'
  const giver = me.role === 'DONOR' || me.role === 'NGO'

  const load = async () => {
    try {
      if (admin) setList(await api('/admin/pending'))
      if (giver) {
        setList(await api('/requests'))
        setCodes(await api('/codes'))
      }
    } catch (e) {
      setMsg({ text: e.message, type: 'error' })
    }
  }

  useEffect(() => {
    load()
    const t = setInterval(load, 10000)
    return () => clearInterval(t)
  }, [])

  const send = async (path, body = {}, successText = 'Saved successfully') => {
    try {
      await api(path, body)
      setMsg({ text: successText, type: 'success' })
      load()
      return true
    } catch (e) {
      setMsg({ text: e.message, type: 'error' })
      return false
    }
  }

  const pendingReqCount = giver
    ? list.filter(r => r.food && r.status === 'PENDING').length
    : 0
  const navItems = getNavItems(me.role, {
    approvals: admin ? list.length : 0,
    pendingReq: me.role === 'DONOR' ? pendingReqCount : 0,
    cart: cartCount,
  })
  const currentNav = navItems.find(n => n.id === tab) || navItems[0]

  const switchTab = id => {
    setTab(id)
    setMenuOpen(false)
    setMsg({ text: '', type: 'success' })
  }

  const RequestsSection = ({ compact = false }) => {
    const items = list.filter(r => r.food)
    const shown = compact ? items.slice(0, 5) : items
    return (
      <div className="space-y-3">
        <SectionHeader
          title={me.role === 'DONOR' ? 'Donation Requests' : 'My Requests'}
          subtitle={
            me.role === 'DONOR'
              ? 'Approve or reject incoming requests from NGOs'
              : 'Track approvals, pickups, and confirm received food'
          }
          action={
            compact && items.length > 5 && (
              <button type="button" className="btn-secondary !py-1.5 !text-xs" onClick={() => switchTab('requests')}>
                View all ({items.length})
              </button>
            )
          }
        />

        {shown.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No requests yet"
            description={
              me.role === 'DONOR'
                ? 'Requests from NGOs claiming your food listings will show up here.'
                : 'Add available food to your cart and send a request to get started.'
            }
          />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Food Item</th>
                  <th>Quantity</th>
                  {me.role === 'DONOR' && <th>NGO</th>}
                  <th>Status</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {shown.map(r => (
                  <tr key={r.id}>
                    <td>
                      <p className="font-semibold text-slate-900">{r.food.name}</p>
                      {r.rejectReason && (
                        <p className="text-xs text-[#DC2626]">Reason: {r.rejectReason}</p>
                      )}
                    </td>
                    <td className="whitespace-nowrap font-medium">
                      {r.quantity} {r.food.unit}
                    </td>
                    {me.role === 'DONOR' && (
                      <td>
                        <p className="font-medium text-slate-800">{r.ngoName}</p>
                        {r.status !== 'PENDING' && r.ngoPhone && (
                          <p className="text-xs text-slate-400">{r.ngoPhone}</p>
                        )}
                      </td>
                    )}
                    <td>
                      <Badge status={r.status} />
                    </td>
                    <td className="text-right">
                      <div className="inline-flex flex-wrap justify-end gap-2">
                        {me.role === 'DONOR' && r.status === 'PENDING' && (
                          <>
                            <button
                              type="button"
                              className="btn !px-3 !py-1.5 !text-xs"
                              onClick={() => send(`/requests/${r.id}/approve`, {}, 'Request approved')}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Approve
                            </button>
                            <button
                              type="button"
                              className="btn-danger !px-3 !py-1.5 !text-xs"
                              onClick={() => send(`/requests/${r.id}/reject`, {}, 'Request rejected')}
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Reject
                            </button>
                          </>
                        )}
                        {me.role === 'NGO' &&
                          ((r.status === 'PICKED_UP' && r.dropped) ||
                            (r.status === 'APPROVED' && r.delivery === 'SELF')) && (
                            <button
                              type="button"
                              className="btn !px-3 !py-1.5 !text-xs"
                              onClick={() => send(`/requests/${r.id}/received`, {}, 'Marked as received')}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Confirm received
                            </button>
                          )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    )
  }

  const PendingApprovalsSection = ({ compact = false }) => {
    const shown = compact ? list.slice(0, 5) : list
    return (
      <div className="space-y-3">
        <SectionHeader
          title="Pending User Approvals"
          subtitle={`${list.length} ${list.length === 1 ? 'account' : 'accounts'} awaiting verification`}
          action={
            compact && list.length > 5 && (
              <button type="button" className="btn-secondary !py-1.5 !text-xs" onClick={() => switchTab('approvals')}>
                View all
              </button>
            )
          }
        />

        {shown.length === 0 ? (
          <EmptyState
            icon={UserCheck}
            title="All caught up!"
            description="No pending user verification requests at the moment."
          />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Phone</th>
                  <th className="text-right">Decision</th>
                </tr>
              </thead>
              <tbody>
                {shown.map(u => (
                  <tr key={u.id}>
                    <td className="font-semibold text-slate-900">{u.name}</td>
                    <td>
                      <Badge status={u.role} />
                    </td>
                    <td>{u.phone}</td>
                    <td className="text-right">
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          className="btn !px-3 !py-1.5 !text-xs"
                          onClick={() => send('/admin/users/' + u.id, { status: 'APPROVED' }, 'User approved')}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Approve
                        </button>
                        <button
                          type="button"
                          className="btn-danger !px-3 !py-1.5 !text-xs"
                          onClick={() => {
                            const reason = prompt('Reason for rejection')
                            if (reason) send('/admin/users/' + u.id, { status: 'REJECTED', reason }, 'User rejected')
                          }}
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    )
  }

  const CodesBanner = () =>
    giver && codes.length > 0 ? (
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {codes.map(c => (
          <div
            key={c}
            className="flex items-center gap-3 rounded-[14px] border border-green-200 bg-[#DCFCE7]/70 px-4 py-3.5 text-[#14532D] shadow-sm"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#22C55E] text-white">
              <KeyRound className="h-4 w-4" />
            </div>
            <p className="text-sm font-bold">{c}</p>
          </div>
        ))}
      </div>
    ) : null

  const roleLabel = me.role === 'NGO' ? 'NGO' : me.role.charAt(0) + me.role.slice(1).toLowerCase()
  const initials = (me.name || me.role || 'U')
    .split(' ')
    .map(w => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Mobile Sidebar Backdrop */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-[1px] lg:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* Fixed Dark Green Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[250px] flex-col bg-[#14532D] text-white transition-transform duration-200 lg:translate-x-0 ${
          menuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-[68px] items-center justify-between border-b border-white/10 px-5">
          <BrandLogo light subtitle={`${roleLabel} Portal`} />
          <button
            type="button"
            className="rounded-lg p-1.5 text-green-200 hover:bg-white/10 lg:hidden"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5">
          <p className="mb-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-green-200/60">
            Menu
          </p>
          <ul className="space-y-1">
            {navItems.map(({ id, label, icon: Icon, badge }) => {
              const active = tab === id
              return (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => switchTab(id)}
                    className={`flex w-full items-center justify-between rounded-[10px] px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                      active
                        ? 'bg-[#22C55E] text-[#052E16] font-semibold shadow-sm'
                        : 'text-green-100/85 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-[18px] w-[18px] shrink-0" />
                      {label}
                    </span>
                    {badge > 0 && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          active
                            ? 'bg-[#14532D] text-white'
                            : 'bg-[#F59E0B] text-white'
                        }`}
                      >
                        {badge}
                      </span>
                    )}
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="border-t border-white/10 p-3">
          <div className="mb-2 flex items-center gap-2.5 rounded-[10px] bg-white/5 px-3 py-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#22C55E] text-xs font-bold text-[#052E16]">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{me.name}</p>
              <p className="truncate text-[11px] text-green-200/75">{roleLabel}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center justify-center gap-2 rounded-[10px] px-3 py-2 text-sm font-medium text-green-100 transition-colors hover:bg-red-500/20 hover:text-red-100"
          >
            <LogOut className="h-4 w-4" />
            Log out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="lg:pl-[250px]">
        {/* Sticky White Top Navbar */}
        <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-display text-lg font-bold leading-tight text-[#14532D] sm:text-xl">
                {currentNav.label}
              </h1>
              <p className="hidden text-xs text-slate-500 sm:block">
                Welcome back, {me.name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Notifications me={me} api={api} />
            <div className="hidden h-8 w-px bg-slate-200 sm:block" />
            <div className="hidden items-center gap-2.5 sm:flex">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#DCFCE7] text-xs font-bold text-[#14532D]">
                {initials}
              </div>
              <div className="leading-tight">
                <p className="text-sm font-semibold text-slate-800">{me.name}</p>
                <p className="text-[11px] font-medium text-[#16A34A]">{roleLabel}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="mx-auto max-w-[1400px] space-y-6 p-4 sm:p-6">
          {msg.text && <Alert type={msg.type}>{msg.text}</Alert>}

          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-6 animate-fade-in">
              {/* Role Welcome / Primary Action Banner */}
              <div className="card flex flex-col gap-4 border-green-200 bg-gradient-to-r from-[#14532D] to-[#166534] p-6 text-white sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-green-100">
                    <Clock className="h-3 w-3 text-[#22C55E]" />
                    {roleLabel} Dashboard
                  </span>
                  <h2 className="mt-2 font-display text-2xl font-bold text-white">
                    Hello, {me.name}
                  </h2>
                  <p className="mt-1 max-w-xl text-sm text-green-100/85">
                    {me.role === 'DONOR' && 'Share surplus food quickly and track every pickup in real time.'}
                    {me.role === 'NGO' && 'Discover fresh food donations nearby and coordinate safe delivery.'}
                    {me.role === 'VOLUNTEER' && 'Accept nearby delivery tasks and help meals reach those in need.'}
                    {me.role === 'ADMIN' && 'Monitor platform impact, verify accounts, and keep operations running smoothly.'}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2.5">
                  {me.role === 'DONOR' && (
                    <button
                      type="button"
                      onClick={() => switchTab('add')}
                      className="inline-flex items-center gap-2 rounded-[10px] bg-[#22C55E] px-5 py-2.5 text-sm font-semibold text-[#052E16] transition-all hover:bg-[#4ADE80]"
                    >
                      <PlusCircle className="h-4 w-4" />
                      Add Donation
                    </button>
                  )}
                  {me.role === 'NGO' && (
                    <button
                      type="button"
                      onClick={() => switchTab('browse')}
                      className="inline-flex items-center gap-2 rounded-[10px] bg-[#22C55E] px-5 py-2.5 text-sm font-semibold text-[#052E16] transition-all hover:bg-[#4ADE80]"
                    >
                      <Utensils className="h-4 w-4" />
                      Browse Food
                    </button>
                  )}
                  {me.role === 'VOLUNTEER' && (
                    <button
                      type="button"
                      onClick={() => switchTab('tasks')}
                      className="inline-flex items-center gap-2 rounded-[10px] bg-[#22C55E] px-5 py-2.5 text-sm font-semibold text-[#052E16] transition-all hover:bg-[#4ADE80]"
                    >
                      <Truck className="h-4 w-4" />
                      View Tasks
                    </button>
                  )}
                  {me.role === 'ADMIN' && (
                    <button
                      type="button"
                      onClick={() => switchTab('reports')}
                      className="inline-flex items-center gap-2 rounded-[10px] bg-[#22C55E] px-5 py-2.5 text-sm font-semibold text-[#052E16] transition-all hover:bg-[#4ADE80]"
                    >
                      <BarChart3 className="h-4 w-4" />
                      View Reports
                    </button>
                  )}
                </div>
              </div>

              <StatCards api={api} />
              <CodesBanner />

              {admin && <PendingApprovalsSection compact />}
              {giver && <RequestsSection compact />}
              {me.role === 'VOLUNTEER' && <Volunteer api={api} />}
              {admin && <Reports api={api} />}
            </div>
          )}

          {/* DONOR TABS */}
          {me.role === 'DONOR' && tab === 'add' && (
            <div className="mx-auto max-w-3xl">
              <SectionHeader
                title="Add a Food Donation"
                subtitle="Provide clear details and expiry time so NGOs can pick up quickly"
              />
              <AddFood onSend={v => send('/foods', v, 'Food donation posted successfully!')} />
            </div>
          )}
          {me.role === 'DONOR' && tab === 'donations' && (
            <DonorFoods api={api} onAddClick={() => switchTab('add')} />
          )}

          {/* NGO TABS */}
          {me.role === 'NGO' && tab === 'browse' && (
            <NgoFoods
              api={api}
              view="browse"
              onCartChange={setCartCount}
              onGoCart={() => switchTab('cart')}
            />
          )}
          {me.role === 'NGO' && tab === 'cart' && (
            <NgoFoods
              api={api}
              view="cart"
              onCartChange={setCartCount}
              onGoBrowse={() => switchTab('browse')}
            />
          )}

          {/* SHARED REQUESTS TAB */}
          {giver && tab === 'requests' && (
            <div className="space-y-5 animate-fade-in">
              <CodesBanner />
              <RequestsSection />
            </div>
          )}

          {/* VOLUNTEER TAB */}
          {me.role === 'VOLUNTEER' && tab === 'tasks' && <Volunteer api={api} />}

          {/* ADMIN TABS */}
          {admin && tab === 'approvals' && <PendingApprovalsSection />}
          {admin && tab === 'users' && <AdminPanel api={api} section="users" />}
          {admin && tab === 'donations' && <AdminPanel api={api} section="donations" />}
          {admin && tab === 'complaints' && <AdminPanel api={api} section="complaints" />}
          {admin && tab === 'reports' && <Reports api={api} />}

          {/* SUPPORT & SETTINGS */}
          {!admin && tab === 'support' && <Support api={api} />}
          {!admin && tab === 'settings' && <ProfileSettings me={me} api={api} />}
        </main>
      </div>
    </div>
  )
}
