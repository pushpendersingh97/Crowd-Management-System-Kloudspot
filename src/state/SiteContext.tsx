import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getSites } from '../api/endpoints'
import type { Site } from '../api/types'
import { todayIn } from '../lib/time'

interface SiteState {
  sites: Site[]
  site: Site | null
  setSiteId: (id: string) => void
  /** Selected local date (YYYY-MM-DD) in the site's timezone. */
  date: string
  setDate: (d: string) => void
  isLoading: boolean
  error: Error | null
}

const SITE_KEY = 'cms.siteId'
const SiteContext = createContext<SiteState | null>(null)

export function SiteProvider({ children }: { children: ReactNode }) {
  const sitesQuery = useQuery({ queryKey: ['sites'], queryFn: getSites, staleTime: Infinity })
  const [siteId, setSiteIdState] = useState<string | null>(() => localStorage.getItem(SITE_KEY))
  const [dateOverride, setDate] = useState<string | null>(null)

  const sites = useMemo(() => sitesQuery.data ?? [], [sitesQuery.data])
  const site = sites.find((s) => s.siteId === siteId) ?? sites[0] ?? null

  useEffect(() => {
    if (site) localStorage.setItem(SITE_KEY, site.siteId)
  }, [site])

  const date = dateOverride ?? (site ? todayIn(site.timezone) : todayIn('UTC'))

  const value = useMemo<SiteState>(
    () => ({
      sites,
      site,
      setSiteId: setSiteIdState,
      date,
      setDate,
      isLoading: sitesQuery.isLoading,
      error: sitesQuery.error,
    }),
    [sites, site, date, sitesQuery.isLoading, sitesQuery.error],
  )
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSite() {
  const ctx = useContext(SiteContext)
  if (!ctx) throw new Error('useSite must be used inside SiteProvider')
  return ctx
}
