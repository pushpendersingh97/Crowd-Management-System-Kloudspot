import { useMemo, useState } from 'react'
import { TODAY_REFRESH_INTERVAL, useEntryExit } from '../api/queries'
import type { EntryRecord } from '../api/types'
import { useSite } from '../state/SiteContext'
import { useNow } from '../lib/useNow'
import { dayRanges } from '../lib/time'
import { ErrorNote, PageHeader, Skeleton } from '../components/ui'
import { ChevronLeftIcon, ChevronRightIcon } from '../components/icons'

const PAGE_SIZES = [10, 25, 50]

export function EntriesPage() {
  const { site, date } = useSite()
  const tz = site?.timezone ?? 'UTC'
  const now = useNow(TODAY_REFRESH_INTERVAL)
  const { current, isToday } = useMemo(() => dayRanges(date, tz, now), [date, tz, now])
  const [pageSize, setPageSize] = useState(10)
  // Page resets to 1 whenever the site, day or page size changes.
  const filterKey = `${site?.siteId}|${date}|${pageSize}`
  const [pageState, setPageState] = useState({ key: filterKey, page: 1 })
  const page = pageState.key === filterKey ? pageState.page : 1
  const setPage = (p: number) => setPageState({ key: filterKey, page: p })

  const q = useEntryExit({ siteId: site?.siteId, range: current, isToday, pageNumber: page, pageSize })
  const data = q.data
  const totalPages = Math.max(1, data?.totalPages ?? 1)

  const time = useMemo(
    () => new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit', hour12: true }),
    [tz],
  )

  return (
    <div className="mx-auto max-w-[1400px]">
      <PageHeader title="Crowd Entries" />

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-slate-100 text-[15px] text-slate-900">
              <tr>
                {['Name', 'Sex', 'Entry', 'Exit', 'Dwell Time'].map((h) => (
                  <th key={h} className="px-6 py-4 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className={`text-slate-600 transition-opacity ${q.isPlaceholderData ? 'opacity-50' : ''}`}>
              {q.isLoading &&
                Array.from({ length: pageSize > 10 ? 10 : pageSize }, (_, i) => (
                  <tr key={i} className="border-t border-slate-100">
                    {Array.from({ length: 5 }, (_, j) => (
                      <td key={j} className="px-6 py-3.5"><Skeleton className="h-4 w-24" /></td>
                    ))}
                  </tr>
                ))}
              {q.error && (
                <tr><td colSpan={5} className="px-6 py-10"><ErrorNote error={q.error} onRetry={() => q.refetch()} /></td></tr>
              )}
              {data && data.records.length === 0 && (
                <tr><td colSpan={5} className="px-6 py-12 text-center text-slate-400">No entries for this day</td></tr>
              )}
              {data?.records.map((r) => <Row key={`${r.personId}-${r.entryUtc}`} r={r} fmt={(t) => time.format(t)} />)}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
        <span>
          {data && data.totalRecords > 0
            ? `${((page - 1) * pageSize + 1).toLocaleString()}–${Math.min(page * pageSize, data.totalRecords).toLocaleString()} of ${data.totalRecords.toLocaleString()}`
            : ''}
        </span>
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        <label className="flex items-center gap-2">
          Rows
          <select value={pageSize} onChange={(e) => setPageSize(Number(e.target.value))} className="rounded border border-slate-300 bg-white px-2 py-1">
            {PAGE_SIZES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
      </div>
    </div>
  )
}

function Row({ r, fmt }: { r: EntryRecord; fmt: (t: number) => string }) {
  return (
    <tr className="border-t border-slate-100 hover:bg-slate-50/60">
      <td className="px-6 py-3">
        <div className="flex items-center gap-3">
          <Avatar name={r.personName} />
          <span className="truncate">{r.personName || '—'}</span>
        </div>
      </td>
      <td className="px-6 py-3 capitalize">{r.gender ?? '--'}</td>
      <td className="px-6 py-3 tabular-nums">{fmt(r.entryUtc)}</td>
      <td className="px-6 py-3 tabular-nums">{r.exitUtc ? fmt(r.exitUtc) : '--'}</td>
      <td className="px-6 py-3 tabular-nums">{r.dwellMinutes != null ? hhmm(r.dwellMinutes) : '--'}</td>
    </tr>
  )
}

function hhmm(minutes: number) {
  const total = Math.round(minutes)
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

const AVATAR_COLORS = ['#357d78', '#5fa8a2', '#7c8b9a', '#a0785a', '#6b7fb8', '#9a6b8f']
function Avatar({ name }: { name: string }) {
  const initials = name.split(/\s+/).map((p) => p[0]).slice(0, 2).join('').toUpperCase()
  const color = AVATAR_COLORS[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_COLORS.length]
  return (
    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-white" style={{ background: color }} aria-hidden>
      {initials}
    </span>
  )
}

/** Page list like `1 2 3 … 5`, always showing first, last and neighbours of current. */
function pageItems(page: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const set = new Set([1, total, page - 1, page, page + 1].filter((p) => p >= 1 && p <= total))
  if (page <= 3) [2, 3, 4].forEach((p) => set.add(p))
  if (page >= total - 2) [total - 3, total - 2, total - 1].forEach((p) => set.add(p))
  const sorted = [...set].sort((a, b) => a - b)
  const out: (number | '…')[] = []
  sorted.forEach((p, i) => {
    if (i && p - sorted[i - 1] > 1) out.push('…')
    out.push(p)
  })
  return out
}

function Pagination({ page, totalPages, onChange }: { page: number; totalPages: number; onChange: (p: number) => void }) {
  return (
    <nav aria-label="Pagination" className="flex items-center gap-1">
      <button disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Previous page"
        className="rounded p-1.5 hover:bg-slate-200 disabled:opacity-30 disabled:hover:bg-transparent">
        <ChevronLeftIcon className="h-4 w-4" />
      </button>
      {pageItems(page, totalPages).map((p, i) =>
        p === '…' ? (
          <span key={`e${i}`} className="rounded border border-slate-400 px-1.5 text-xs leading-5">…</span>
        ) : (
          <button key={p} onClick={() => onChange(p)} aria-current={p === page ? 'page' : undefined}
            className={`min-w-8 px-2 py-1 tabular-nums ${p === page ? 'border-b-2 border-brand-500 font-medium text-slate-900' : 'hover:text-slate-900'}`}>
            {p}
          </button>
        ),
      )}
      <button disabled={page >= totalPages} onClick={() => onChange(page + 1)} aria-label="Next page"
        className="rounded p-1.5 hover:bg-slate-200 disabled:opacity-30 disabled:hover:bg-transparent">
        <ChevronRightIcon className="h-4 w-4" />
      </button>
    </nav>
  )
}
