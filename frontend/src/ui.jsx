import React from 'react'
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Info,
  Leaf,
} from 'lucide-react'

const BADGE_STYLES = {
  // Green / Success
  AVAILABLE: 'bg-[#DCFCE7] text-[#14532D] ring-1 ring-green-200',
  APPROVED: 'bg-[#DCFCE7] text-[#15803D] ring-1 ring-green-200',
  COMPLETED: 'bg-[#DCFCE7] text-[#15803D] ring-1 ring-green-200',
  RECEIVED: 'bg-[#DCFCE7] text-[#15803D] ring-1 ring-green-200',
  DELIVERED: 'bg-[#DCFCE7] text-[#15803D] ring-1 ring-green-200',
  RESOLVED: 'bg-[#DCFCE7] text-[#15803D] ring-1 ring-green-200',
  VEG: 'bg-[#DCFCE7] text-[#15803D] ring-1 ring-green-200',
  ON: 'bg-[#DCFCE7] text-[#15803D] ring-1 ring-green-200',

  // Yellow / Pending
  PENDING: 'bg-yellow-50 text-yellow-800 ring-1 ring-yellow-200',
  WAITING: 'bg-yellow-50 text-yellow-800 ring-1 ring-yellow-200',

  // Blue / Info
  PICKED_UP: 'bg-blue-50 text-[#2563EB] ring-1 ring-blue-200',
  IN_PROGRESS: 'bg-blue-50 text-[#2563EB] ring-1 ring-blue-200',
  VOLUNTEER: 'bg-blue-50 text-[#2563EB] ring-1 ring-blue-200',
  SELF: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  DONOR: 'bg-[#DCFCE7] text-[#14532D] ring-1 ring-green-200',
  NGO: 'bg-blue-50 text-[#2563EB] ring-1 ring-blue-200',
  ADMIN: 'bg-slate-900 text-white',

  // Warm orange / Warning
  EXPIRING: 'bg-amber-50 text-[#B45309] ring-1 ring-amber-200',
  'ALL GIVEN OUT': 'bg-slate-100 text-slate-600 ring-1 ring-slate-200',
  'NON-VEG': 'bg-amber-50 text-[#B45309] ring-1 ring-amber-200',
  NONVEG: 'bg-amber-50 text-[#B45309] ring-1 ring-amber-200',

  // Red / Danger
  REJECTED: 'bg-red-50 text-[#DC2626] ring-1 ring-red-200',
  CANCELLED: 'bg-red-50 text-[#DC2626] ring-1 ring-red-200',
  EXPIRED: 'bg-red-50 text-[#DC2626] ring-1 ring-red-200',
  BLOCKED: 'bg-red-50 text-[#DC2626] ring-1 ring-red-200',
  SPOILED: 'bg-red-50 text-[#DC2626] ring-1 ring-red-200',
  OFF: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200',
}

export function Badge({ status, children, className = '' }) {
  const key = String(status || children || '').trim().toUpperCase().replace(/_/g, ' ')
  const lookup = String(status || children || '').trim().toUpperCase()
  const style =
    BADGE_STYLES[lookup] ||
    BADGE_STYLES[key] ||
    'bg-slate-100 text-slate-700 ring-1 ring-slate-200'
  const label = children || String(status || '').replace(/_/g, ' ')
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize whitespace-nowrap ${style} ${className}`}
    >
      {label}
    </span>
  )
}

export function ExpiryBadge({ expiry }) {
  if (!expiry) return null
  const ms = new Date(expiry).getTime() - Date.now()
  if (Number.isNaN(ms)) return null
  const hours = ms / (1000 * 60 * 60)

  if (ms <= 0) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#DC2626] ring-1 ring-red-200 whitespace-nowrap">
        <AlertCircle className="h-3 w-3" />
        Expired
      </span>
    )
  }

  if (hours <= 6) {
    const mins = Math.max(1, Math.round(ms / 60000))
    const label = hours < 1 ? `${mins}m left` : `${Math.round(hours)}h left`
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#B45309] ring-1 ring-amber-200 whitespace-nowrap">
        <AlertTriangle className="h-3 w-3 text-[#F59E0B]" />
        Expiring · {label}
      </span>
    )
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 whitespace-nowrap">
      <Clock className="h-3 w-3 text-slate-400" />
      Best before {new Date(expiry).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
    </span>
  )
}

export function Alert({ type = 'info', children, className = '' }) {
  if (!children) return null
  const map = {
    success: {
      wrap: 'bg-[#DCFCE7]/70 border-green-200 text-[#14532D]',
      icon: CheckCircle2,
    },
    error: {
      wrap: 'bg-red-50 border-red-200 text-[#DC2626]',
      icon: AlertCircle,
    },
    warning: {
      wrap: 'bg-amber-50 border-amber-200 text-amber-800',
      icon: AlertTriangle,
    },
    info: {
      wrap: 'bg-blue-50 border-blue-200 text-[#2563EB]',
      icon: Info,
    },
  }
  const { wrap, icon: Icon } = map[type] || map.info
  return (
    <div
      role="status"
      className={`flex items-start gap-2.5 rounded-[10px] border px-3.5 py-2.5 text-sm font-medium animate-fade-in ${wrap} ${className}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{children}</span>
    </div>
  )
}

export function SectionHeader({ title, subtitle, action }) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="font-display text-lg font-semibold text-brand-dark sm:text-xl">
          {title}
        </h2>
        {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

export function EmptyState({ icon: Icon = Leaf, title, description, action }) {
  return (
    <div className="card flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DCFCE7] text-brand-dark">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="font-display text-base font-semibold text-slate-800">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function BrandLogo({ light = false, subtitle = 'Zero Waste Platform' }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#22C55E] text-[#14532D] shadow-sm">
        <Leaf className="h-5 w-5 stroke-[2.3]" />
      </div>
      <div className="leading-tight">
        <p className={`font-display text-lg font-bold tracking-tight ${light ? 'text-white' : 'text-brand-dark'}`}>
          FoodBridge
        </p>
        {subtitle && (
          <p className={`text-[11px] font-medium ${light ? 'text-green-200/80' : 'text-slate-500'}`}>
            {subtitle}
          </p>
        )}
      </div>
    </div>
  )
}
