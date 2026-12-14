import { useRef, type ReactNode } from 'react'
import { useSite } from '../state/SiteContext'
import { todayIn } from '../lib/time'
import { CalendarIcon } from './icons'

export function Card({ title, right, children, className = '' }: { title?: string; right?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-lg bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ${className}`}>
      {(title || right) && (
        <div className="mb-3 flex items-center justify-between">
          {title && <h3 className="text-base font-medium text-slate-900">{title}</h3>}
          {right}
        </div>
      )}
      {children}
    </section>
  )
}

export function Skeleton({ className = '', style }: { className?: string; style?: React.CSSProperties }) {
  return <div style={style} className={`animate-pulse rounded bg-slate-200/70 ${className}`} />
}

export function ErrorNote({ error, onRetry }: { error: Error; onRetry?: () => void }) {
  return (
    <div className="flex items-center gap-2 text-sm text-red-600">
      <span>{error.message}</span>
      {onRetry && (
        <button onClick={onRetry} className="font-medium underline underline-offset-2">
          Retry
        </button>
      )}
    </div>
  )
}

export function Legend({ items }: { items: { label: string; color: string }[] }) {
  return (
    <div className="flex items-center gap-4 text-sm text-slate-500">
      {items.map((i) => (
        <span key={i.label} className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full" style={{ background: i.color }} />
          {i.label}
        </span>
      ))}
    </div>
  )
}

/** "Today" button that opens a native date picker; label shows the chosen day. */
export function DateButton() {
  const { site, date, setDate } = useSite()
  const ref = useRef<HTMLInputElement>(null)
  const today = site ? todayIn(site.timezone) : ''
  const label =
    date === today
      ? 'Today'
      : new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(date))

  return (
    <div className="relative">
      <button
        onClick={() => ref.current?.showPicker?.() ?? ref.current?.focus()}
        className="flex h-10 w-52 items-center gap-2 rounded border border-slate-300 bg-white px-4 text-[15px] text-slate-800 hover:border-slate-400"
      >
        <CalendarIcon className="h-5 w-5" />
        {label}
        {date !== today && (
          <span
            role="button"
            tabIndex={0}
            onClick={(e) => {
              e.stopPropagation()
              setDate(today)
            }}
            className="ml-auto text-xs text-brand-600 hover:underline"
          >
            Reset
          </span>
        )}
      </button>
      <input
        ref={ref}
        type="date"
        aria-label="Select date"
        max={today}
        value={date}
        onChange={(e) => e.target.value && setDate(e.target.value)}
        className="pointer-events-none absolute inset-0 opacity-0"
        tabIndex={-1}
      />
    </div>
  )
}

export function PageHeader({ title }: { title: string }) {
  return (
    <div className="mb-5 flex items-center justify-between">
      <h1 className="text-xl font-medium text-slate-900">{title}</h1>
      <DateButton />
    </div>
  )
}
