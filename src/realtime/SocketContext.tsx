import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { io } from 'socket.io-client'
import { API_BASE } from '../config'
import { useAuth } from '../auth/AuthContext'

export interface AlertEvent {
  id: string
  receivedAt: number
  action: string // entry | exit | ...
  zone: string
  site: string
  siteId?: string
  severity: string
  raw: Record<string, unknown>
}

interface SocketState {
  connected: boolean
  /** Latest live occupancy per siteId (summed across zones when the event is zone-level). */
  liveOccupancy: Record<string, number>
  alerts: AlertEvent[]
  clearAlerts: () => void
}

const SocketContext = createContext<SocketState | null>(null)
const MAX_ALERTS = 50

type Payload = Record<string, unknown>
const num = (p: Payload, ...keys: string[]) => {
  for (const k of keys) if (typeof p[k] === 'number') return p[k] as number
  return undefined
}
const str = (p: Payload, ...keys: string[]) => {
  for (const k of keys) if (typeof p[k] === 'string' && p[k]) return p[k] as string
  return undefined
}

/**
 * Event names aren't documented in Swagger, so we match by name pattern
 * (alert*, *occupancy*) and read fields defensively.
 */
export function SocketProvider({ children }: { children: ReactNode }) {
  const { token } = useAuth()
  const [connected, setConnected] = useState(false)
  const [siteTotals, setSiteTotals] = useState<Record<string, number>>({})
  const [zoneCounts, setZoneCounts] = useState<Record<string, Record<string, number>>>({})
  const [alerts, setAlerts] = useState<AlertEvent[]>([])

  useEffect(() => {
    if (!token) return
    const socket = io(API_BASE, { auth: { token }, transports: ['websocket', 'polling'] })
    socket.on('connect', () => setConnected(true))
    socket.on('disconnect', () => setConnected(false))

    socket.onAny((event: string, ...args: unknown[]) => {
      const p = (args[0] && typeof args[0] === 'object' ? args[0] : {}) as Payload
      if (import.meta.env.DEV) console.debug('[socket]', event, p)

      if (/occup/i.test(event)) {
        const siteId = str(p, 'siteId', 'site_id')
        const value = num(p, 'occupancy', 'liveOccupancy', 'count', 'current', 'value', 'total')
        if (!siteId || value === undefined) return
        const zoneId = str(p, 'zoneId', 'zone_id', 'floorId')
        if (zoneId) {
          setZoneCounts((prev) => ({ ...prev, [siteId]: { ...prev[siteId], [zoneId]: value } }))
        } else {
          setSiteTotals((prev) => ({ ...prev, [siteId]: value }))
        }
      } else if (/alert/i.test(event)) {
        const alert: AlertEvent = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          receivedAt: Date.now(),
          action: str(p, 'action', 'type', 'eventType') ?? 'event',
          zone: str(p, 'zoneName', 'zone', 'zoneId') ?? 'Unknown zone',
          site: str(p, 'siteName', 'site', 'siteId') ?? '',
          siteId: str(p, 'siteId'),
          severity: (str(p, 'severity', 'level') ?? 'low').toLowerCase(),
          raw: p,
        }
        setAlerts((prev) => [alert, ...prev].slice(0, MAX_ALERTS))
      }
    })

    return () => {
      socket.disconnect()
      setConnected(false)
    }
  }, [token])

  const liveOccupancy = useMemo(() => {
    const out: Record<string, number> = { ...siteTotals }
    for (const [siteId, zones] of Object.entries(zoneCounts)) {
      if (out[siteId] === undefined) out[siteId] = Object.values(zones).reduce((a, b) => a + b, 0)
    }
    return out
  }, [siteTotals, zoneCounts])

  const value = useMemo(
    () => ({ connected, liveOccupancy, alerts, clearAlerts: () => setAlerts([]) }),
    [connected, liveOccupancy, alerts],
  )
  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useRealtime() {
  const ctx = useContext(SocketContext)
  if (!ctx) throw new Error('useRealtime must be used inside SocketProvider')
  return ctx
}
