import { useMemo } from 'react'
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { TODAY_REFRESH_INTERVAL, useDemographics, useDwell, useFootfall, useOccupancy } from '../api/queries'
import { useRealtime } from '../realtime/SocketContext'
import { useSite } from '../state/SiteContext'
import { useNow } from '../lib/useNow'
import { dayRanges, formatTime, pctChange, type Range } from '../lib/time'
import { Card, ErrorNote, Legend, PageHeader, Skeleton } from '../components/ui'
import { PersonDressIcon, PersonIcon, TrendIcon } from '../components/icons'

const C = {
  occupancy: '#5fa8a2',
  male: '#86aeaa',
  female: '#b6dcd9',
  live: '#c0392b',
}

export function DashboardPage() {
  const { site, date, error: siteError } = useSite()
  const { liveOccupancy, connected } = useRealtime()
  const tz = site?.timezone ?? 'UTC'
  const now = useNow(TODAY_REFRESH_INTERVAL)
  const siteId = site?.siteId
  const { current, previous, isToday } = useMemo(() => dayRanges(date, tz, now), [date, tz, now])

  const footfall = useFootfall({ siteId, range: current, isToday })
  const footfallPrev = useFootfall({ siteId, range: previous, isToday: false })
  const dwell = useDwell({ siteId, range: current, isToday })
  const dwellPrev = useDwell({ siteId, range: previous, isToday: false })
  const occupancy = useOccupancy({ siteId, range: current, isToday })
  const occupancyPrev = useOccupancy({ siteId, range: previous, isToday: false })
  const demographics = useDemographics({ siteId, range: current, isToday })

  // The API also returns the bucket starting at `toUtc` (next day's 00:00, always 0) — drop it.
  const occBuckets = useMemo(() => inRange(occupancy.data?.buckets, current), [occupancy.data, current])
  const occPrevBuckets = useMemo(() => inRange(occupancyPrev.data?.buckets, previous), [occupancyPrev.data, previous])
  const occSeries = useMemo(
    () => occBuckets.map((b) => ({ label: formatTime(b.utc, tz), value: Math.round(b.avg) })),
    [occBuckets, tz],
  )
  const demoSeries = useMemo(
    () =>
      inRange(demographics.data?.buckets, current).map((b) => ({
        label: formatTime(b.utc, tz),
        male: Math.round(b.male),
        female: Math.round(b.female),
      })),
    [demographics.data, current, tz],
  )

  // Live occupancy: socket value when viewing today, else the latest hourly bucket.
  const lastBucket = occBuckets.at(-1)?.avg
  const prevBucket = occPrevBuckets.at(-1)?.avg
  const socketValue = isToday && siteId ? liveOccupancy[siteId] : undefined
  const occValue = socketValue ?? (lastBucket !== undefined ? Math.round(lastBucket) : undefined)
  const dayWord = isToday ? 'yesterday' : 'previous day'

  if (siteError) return <ErrorNote error={siteError} />

  return (
    <div className="mx-auto max-w-[1400px]">
      <PageHeader title="Overview" />

      <h2 className="mb-3 text-lg font-medium text-slate-900">Occupancy</h2>
      <div className="grid gap-3 lg:grid-cols-3">
        <section className="grid grid-cols-2 rounded-lg bg-white p-4 lg:col-span-2">
          <Kpi
            title={isToday ? 'Live Occupancy' : 'Occupancy (last hour)'}
            value={occValue?.toLocaleString()}
            delta={occValue !== undefined && prevBucket !== undefined ? pctChange(occValue, prevBucket) : null}
            dayWord={dayWord}
            loading={occupancy.isLoading && socketValue === undefined}
            error={socketValue === undefined ? occupancy.error : null}
            badge={isToday && connected ? <LiveDot /> : null}
          />
          <Kpi
            className="border-l border-slate-200 pl-8"
            title={isToday ? 'Today’s Footfall' : 'Footfall'}
            value={footfall.data?.footfall.toLocaleString()}
            delta={footfall.data && footfallPrev.data ? pctChange(footfall.data.footfall, footfallPrev.data.footfall) : null}
            dayWord={dayWord}
            loading={footfall.isLoading}
            error={footfall.error}
          />
        </section>
        <section className="rounded-lg bg-white p-4">
          <Kpi
            title="Avg Dwell Time"
            value={dwell.data ? formatDwell(dwell.data.avgDwellMinutes) : undefined}
            delta={dwell.data && dwellPrev.data ? pctChange(dwell.data.avgDwellMinutes, dwellPrev.data.avgDwellMinutes) : null}
            dayWord={dayWord}
            loading={dwell.isLoading}
            error={dwell.error}
          />
        </section>
      </div>

      <Card className="mt-3" title="Overall Occupancy" right={<Legend items={[{ label: 'Occupancy', color: C.occupancy }]} />}>
        <ChartState query={occupancy} empty={occSeries.length === 0}>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={occSeries} margin={{ top: 30, right: 16, left: 8, bottom: 20 }}>
              <defs>
                <linearGradient id="occFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={C.occupancy} stopOpacity={0.18} />
                  <stop offset="100%" stopColor={C.occupancy} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="4 4" stroke="#e8ecef" />
              <XAxis dataKey="label" tick={axisTick} tickLine={false} axisLine={{ stroke: '#d5dbe0' }} minTickGap={24}
                label={{ value: 'Time', position: 'insideBottom', offset: -14, fill: '#334155', fontSize: 14 }} />
              <YAxis tick={axisTick} tickLine={false} axisLine={{ stroke: '#d5dbe0' }} width={48}
                label={{ value: 'Count', angle: -90, position: 'insideLeft', fill: '#334155', fontSize: 14 }} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => [v, 'Occupancy']} />
              <Area type="monotone" dataKey="value" stroke={C.occupancy} strokeWidth={2} fill="url(#occFill)" />
              {isToday && occSeries.length > 0 && (
                <ReferenceLine x={occSeries.at(-1)!.label} stroke={C.live} strokeDasharray="4 3" strokeWidth={1.5} label={<LiveFlag />} />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </ChartState>
      </Card>

      <h2 className="mb-3 mt-6 text-lg font-medium text-slate-900">Demographics</h2>
      <div className="grid gap-3 lg:grid-cols-[minmax(280px,1fr)_2.2fr]">
        <Card title="Chart of Demographics">
          <ChartState query={demographics} empty={demoSeries.length === 0} height={280}>
            <DemographicsDonut series={demoSeries} />
          </ChartState>
        </Card>
        <Card title="Demographics Analysis" right={<Legend items={[{ label: 'Male', color: C.male }, { label: 'Female', color: C.female }]} />}>
          <ChartState query={demographics} empty={demoSeries.length === 0}>
            <ResponsiveContainer width="100%" height={320}>
              <AreaChart data={demoSeries} margin={{ top: 10, right: 16, left: 8, bottom: 20 }}>
                <defs>
                  <linearGradient id="maleFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={C.male} stopOpacity={0.2} />
                    <stop offset="100%" stopColor={C.male} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" stroke="#e8ecef" />
                <XAxis dataKey="label" tick={axisTick} tickLine={false} axisLine={{ stroke: '#d5dbe0' }} minTickGap={24}
                  label={{ value: 'Time', position: 'insideBottom', offset: -14, fill: '#334155', fontSize: 14 }} />
                <YAxis tick={axisTick} tickLine={false} axisLine={false} width={48}
                  label={{ value: 'Count', angle: -90, position: 'insideLeft', fill: '#334155', fontSize: 14 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="male" name="Male" stroke={C.male} strokeWidth={2} fill="url(#maleFill)" />
                <Area type="monotone" dataKey="female" name="Female" stroke={C.female} strokeWidth={2} fill="transparent" />
              </AreaChart>
            </ResponsiveContainer>
          </ChartState>
        </Card>
      </div>
    </div>
  )
}

function inRange<B extends { utc: number }>(buckets: B[] | undefined, r: Range): B[] {
  return (buckets ?? []).filter((b) => b.utc >= r.fromUtc - 3_600_000 && b.utc < r.toUtc)
}

const axisTick = { fill: '#475569', fontSize: 13 }
const tooltipStyle = { borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13 }

function formatDwell(minutes: number) {
  const totalSec = Math.round(minutes * 60)
  const m = Math.floor(totalSec / 60)
  const s = totalSec % 60
  return `${String(m).padStart(2, '0')}min ${String(s).padStart(2, '0')}sec`
}

function Kpi({
  title, value, delta, dayWord, loading, error, badge, className = '',
}: {
  title: string
  value: string | undefined
  delta: number | null
  dayWord: string
  loading: boolean
  error: Error | null
  badge?: React.ReactNode
  className?: string
}) {
  return (
    <div className={className}>
      <div className="flex items-center gap-2">
        <h3 className="font-medium text-slate-900">{title}</h3>
        {badge}
      </div>
      {error ? (
        <div className="mt-4"><ErrorNote error={error} /></div>
      ) : loading || value === undefined ? (
        <>
          <Skeleton className="mt-4 h-7 w-28" />
          <Skeleton className="mt-5 h-4 w-44" />
        </>
      ) : (
        <>
          <p className="mt-3 text-2xl font-medium tabular-nums text-slate-900">{value}</p>
          <DeltaLine delta={delta} dayWord={dayWord} />
        </>
      )}
    </div>
  )
}

function DeltaLine({ delta, dayWord }: { delta: number | null; dayWord: string }) {
  if (delta === null) return <p className="mt-4 text-sm text-slate-400">No comparison with {dayWord}</p>
  const up = delta >= 0
  return (
    <div className="mt-2 text-sm text-slate-700">
      <TrendIcon up={up} className={`h-3 w-5 ${up ? 'text-emerald-500' : 'text-red-500'}`} />
      <p className="mt-0.5">
        {Math.abs(Math.round(delta))}% {up ? 'More' : 'Less'} than {dayWord}
      </p>
    </div>
  )
}

function LiveDot() {
  return (
    <span className="flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-red-600">
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-red-500" />
      </span>
      Live
    </span>
  )
}

function LiveFlag(props: { viewBox?: { x: number; y: number } }) {
  const { x = 0, y = 0 } = props.viewBox ?? {}
  return (
    <g transform={`translate(${x - 10}, ${y - 28})`}>
      <rect width="20" height="38" rx="3" fill={C.live} />
      <text x="10" y="19" fill="#fff" fontSize="9" fontWeight="700" textAnchor="middle" dominantBaseline="middle" transform="rotate(-90 10 19)">
        LIVE
      </text>
    </g>
  )
}

function ChartState({
  query, empty, children, height = 280,
}: {
  query: { isLoading: boolean; error: Error | null; refetch: () => unknown }
  empty: boolean
  children: React.ReactNode
  height?: number
}) {
  if (query.isLoading) return <Skeleton className="w-full" style={{ height }} />
  if (query.error) return <div style={{ height }} className="flex items-center justify-center"><ErrorNote error={query.error} onRetry={() => query.refetch()} /></div>
  if (empty) return <div style={{ height }} className="flex items-center justify-center text-sm text-slate-400">No data for this period</div>
  return <>{children}</>
}

function DemographicsDonut({ series }: { series: { male: number; female: number }[] }) {
  const male = series.reduce((a, b) => a + b.male, 0)
  const female = series.reduce((a, b) => a + b.female, 0)
  const total = male + female
  const malePct = total ? Math.round((male / total) * 100) : 0
  const femalePct = total ? 100 - malePct : 0
  const data = [
    { name: 'Male', value: male, color: C.male },
    { name: 'Female', value: female, color: C.female },
  ]
  return (
    <div>
      <div className="relative h-48 w-48">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" innerRadius={68} outerRadius={88} startAngle={210} endAngle={-150} paddingAngle={4} cornerRadius={10} stroke="none">
              {data.map((d) => <Cell key={d.name} fill={d.color} />)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xs text-slate-600">Total Crowd</span>
          <span className="text-base font-semibold text-slate-900">{total ? '100%' : '0%'}</span>
        </div>
      </div>
      <ul className="mt-3 space-y-2 text-sm text-slate-800">
        <li className="flex items-center gap-3"><PersonIcon className="h-7 w-3" style={{ color: C.male }} />{malePct}% Males</li>
        <li className="flex items-center gap-3"><PersonDressIcon className="h-7 w-3" style={{ color: C.female }} />{femalePct}% Females</li>
      </ul>
    </div>
  )
}
