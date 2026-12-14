import { Suspense, useEffect, useRef, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { useRealtime } from '../realtime/SocketContext'
import { useSite } from '../state/SiteContext'
import { Logo } from './Logo'
import { BellIcon, ChevronDownIcon, EntriesIcon, HomeIcon, LogoutIcon, MenuIcon, PinIcon } from './icons'

const NAV = [
  { to: '/dashboard', label: 'Overview', Icon: HomeIcon },
  { to: '/entries', label: 'Crowd Entries', Icon: EntriesIcon },
]

export function AppLayout() {
  const { logout } = useAuth()
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div className="flex h-full">
      <aside
        className={`relative flex shrink-0 flex-col overflow-hidden text-white transition-[width] duration-200 ${collapsed ? 'w-[72px]' : 'w-60'}`}
        style={{ background: 'linear-gradient(160deg,#2b2f30 0%,#1f4f4d 45%,#2a3030 100%)' }}
      >
        <NetworkLines />
        <div className={`relative flex h-16 items-center ${collapsed ? 'justify-center' : 'justify-between px-5'}`}>
          {!collapsed && <Logo className="[&_span]:text-lg [&_svg]:h-6" />}
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="rounded p-1.5 text-white/80 hover:bg-white/10"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <MenuIcon className="h-5 w-5" />
          </button>
        </div>
        <nav className="relative mt-2 flex flex-col gap-1 px-3">
          {NAV.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              title={collapsed ? label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-md py-3 text-[15px] transition ${collapsed ? 'justify-center px-0' : 'px-4'} ${
                  isActive ? 'bg-white/25 shadow-[inset_4px_0_0_0_#fff]' : 'text-white/90 hover:bg-white/10'
                }`
              }
            >
              <Icon className="h-5 w-5 shrink-0" />
              {!collapsed && label}
            </NavLink>
          ))}
        </nav>
        <button
          onClick={logout}
          className={`relative mt-auto mb-6 flex items-center gap-3 py-3 text-[15px] text-white/90 hover:text-white ${collapsed ? 'justify-center' : 'px-7'}`}
        >
          <LogoutIcon className="h-5 w-5" />
          {!collapsed && 'Logout'}
        </button>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="min-h-0 flex-1 overflow-y-auto bg-slate-50 px-6 py-6 lg:px-8">
          <Suspense fallback={null}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  )
}

function Topbar() {
  const { sites, site, setSiteId } = useSite()
  const { email } = useAuth()
  return (
    <header className="flex h-16 shrink-0 items-center gap-5 border-b border-slate-100 bg-white px-4">
      <span className="text-lg font-medium text-slate-800">Crowd Solutions</span>
      <span className="h-7 w-px bg-slate-300" />
      <label className="relative flex items-center rounded-md border border-slate-300 hover:border-slate-400">
        <PinIcon className="pointer-events-none absolute left-2.5 h-4 w-4 text-slate-800" />
        <select
          aria-label="Select site"
          value={site?.siteId ?? ''}
          onChange={(e) => setSiteId(e.target.value)}
          className="h-9 max-w-64 cursor-pointer appearance-none truncate bg-transparent pl-8 pr-9 text-[15px] text-slate-800 outline-none"
        >
          {sites.map((s) => (
            <option key={s.siteId} value={s.siteId}>
              {s.name}
            </option>
          ))}
        </select>
        <ChevronDownIcon className="pointer-events-none absolute right-2.5 h-4 w-4" />
      </label>
      <div className="ml-auto flex items-center gap-5">
        <AlertsBell />
        <div
          title={email ?? ''}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold uppercase text-brand-800"
        >
          {(email ?? '?').slice(0, 1)}
        </div>
      </div>
    </header>
  )
}

const SEVERITY_DOT: Record<string, string> = { high: 'bg-red-500', medium: 'bg-amber-500', low: 'bg-emerald-500' }

function AlertsBell() {
  const { alerts, connected, clearAlerts } = useRealtime()
  const [open, setOpen] = useState(false)
  const [seen, setSeen] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const unread = Math.max(0, alerts.length - seen)

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => {
          setOpen((o) => !o)
          setSeen(alerts.length)
        }}
        className="relative rounded-full p-1.5 text-slate-700 hover:bg-slate-100"
        aria-label={`Alerts${unread ? ` (${unread} new)` : ''}`}
      >
        <BellIcon className="h-6 w-6" />
        {unread > 0 && <span className="absolute right-1.5 top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-red-500" />}
      </button>
      {open && (
        <div className="absolute right-0 z-20 mt-2 w-80 rounded-lg border border-slate-200 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <span className="font-medium">Alerts</span>
            <span className="flex items-center gap-1.5 text-xs text-slate-500">
              <span className={`h-2 w-2 rounded-full ${connected ? 'bg-emerald-500' : 'bg-slate-300'}`} />
              {connected ? 'Live' : 'Offline'}
            </span>
          </div>
          <ul className="max-h-80 overflow-y-auto">
            {alerts.length === 0 && <li className="px-4 py-6 text-center text-sm text-slate-500">No alerts yet</li>}
            {alerts.map((a) => (
              <li key={a.id} className="flex gap-3 border-b border-slate-50 px-4 py-2.5 text-sm">
                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${SEVERITY_DOT[a.severity] ?? 'bg-slate-400'}`} />
                <div className="min-w-0">
                  <p className="truncate">
                    <span className="font-medium capitalize">{a.action}</span> · {a.zone}
                  </p>
                  <p className="text-xs text-slate-500">
                    {a.severity} severity · {new Date(a.receivedAt).toLocaleTimeString()}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          {alerts.length > 0 && (
            <button onClick={clearAlerts} className="w-full py-2 text-sm text-brand-600 hover:bg-slate-50">
              Clear all
            </button>
          )}
        </div>
      )}
    </div>
  )
}

function NetworkLines() {
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-30" preserveAspectRatio="none" viewBox="0 0 240 1200" aria-hidden>
      <g stroke="#5fb0aa" strokeWidth="1" fill="none">
        <path d="M0 520 L85 690 L240 600 M85 690 L210 440 L240 380 M85 690 L0 900 L190 960 L240 1100 M190 960 L85 690 M0 900 L60 1200 M190 960 L120 1200 M210 440 L140 300 L240 250" />
      </g>
    </svg>
  )
}
