const DAY = 86_400_000

/** Offset (ms) of `tz` from UTC at instant `utcMs`. */
function tzOffset(tz: string, utcMs: number): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(new Date(utcMs))
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value)
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'))
  return asUtc - Math.floor(utcMs / 1000) * 1000
}

/** UTC epoch ms of local midnight for `ymd` (YYYY-MM-DD) in `tz`. */
export function zonedMidnight(ymd: string, tz: string): number {
  const [y, m, d] = ymd.split('-').map(Number)
  const guess = Date.UTC(y, m - 1, d)
  let ts = guess - tzOffset(tz, guess)
  ts = guess - tzOffset(tz, ts) // correct across DST transitions
  return ts
}

/** Today's date (YYYY-MM-DD) in `tz`. */
export function todayIn(tz: string, now = Date.now()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(new Date(now))
}

export function shiftDay(ymd: string, days: number): string {
  const [y, m, d] = ymd.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10)
}

export interface Range {
  fromUtc: number
  toUtc: number
}

/**
 * Range for a whole local day; for "today" it ends at `now`.
 * `previous` is the prior day over the same elapsed window, for like-for-like comparison.
 */
export function dayRanges(ymd: string, tz: string, now = Date.now()): { current: Range; previous: Range; isToday: boolean } {
  const from = zonedMidnight(ymd, tz)
  const end = zonedMidnight(shiftDay(ymd, 1), tz)
  const isToday = now >= from && now < end
  const to = isToday ? now : end
  const prevFrom = zonedMidnight(shiftDay(ymd, -1), tz)
  return {
    current: { fromUtc: from, toUtc: to },
    previous: { fromUtc: prevFrom, toUtc: prevFrom + (to - from) },
    isToday,
  }
}

export const DAY_MS = DAY

export function formatTime(utc: number, tz: string): string {
  return new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false }).format(utc)
}

export function formatDateTime(utc: number, tz: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: tz,
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(utc)
}

export function formatDuration(minutes: number | null | undefined): string {
  if (minutes == null || Number.isNaN(minutes)) return '—'
  const total = Math.round(minutes)
  const h = Math.floor(total / 60)
  const m = total % 60
  if (h === 0) return `${m} min`
  return `${h}h ${String(m).padStart(2, '0')}m`
}

/** % change; null when not computable. */
export function pctChange(current: number, previous: number): number | null {
  if (!Number.isFinite(current) || !Number.isFinite(previous)) return null
  if (previous === 0) return current === 0 ? 0 : null
  return ((current - previous) / previous) * 100
}
