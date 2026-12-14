import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getDemographics, getDwell, getEntryExit, getFootfall, getOccupancy } from './endpoints'
import type { Range } from '../lib/time'

// Backend aggregation is slow (seconds per call), so cache generously and
// refresh "today" in the background only; live values come via Socket.IO.
const TODAY_REFRESH_MS = 5 * 60_000

// "Today" refreshes by moving the window end forward (see useNow), which changes the
// query key; keepPreviousData keeps the last numbers on screen while that loads.
const opts = (isToday: boolean) => ({
  staleTime: isToday ? 60_000 : Infinity,
  placeholderData: keepPreviousData,
})

export const TODAY_REFRESH_INTERVAL = TODAY_REFRESH_MS

type Args = { siteId: string | undefined; range: Range; isToday: boolean }

export const useFootfall = ({ siteId, range, isToday }: Args) =>
  useQuery({
    queryKey: ['footfall', siteId, range.fromUtc, range.toUtc],
    queryFn: ({ signal }) => getFootfall({ siteId: siteId!, ...range }, signal),
    enabled: !!siteId,
    ...opts(isToday),
  })

export const useDwell = ({ siteId, range, isToday }: Args) =>
  useQuery({
    queryKey: ['dwell', siteId, range.fromUtc, range.toUtc],
    queryFn: ({ signal }) => getDwell({ siteId: siteId!, ...range }, signal),
    enabled: !!siteId,
    ...opts(isToday),
  })

export const useOccupancy = ({ siteId, range, isToday }: Args) =>
  useQuery({
    queryKey: ['occupancy', siteId, range.fromUtc, range.toUtc],
    queryFn: ({ signal }) => getOccupancy({ siteId: siteId!, ...range }, signal),
    enabled: !!siteId,
    ...opts(isToday),
  })

export const useDemographics = ({ siteId, range, isToday }: Args) =>
  useQuery({
    queryKey: ['demographics', siteId, range.fromUtc, range.toUtc],
    queryFn: ({ signal }) => getDemographics({ siteId: siteId!, ...range }, signal),
    enabled: !!siteId,
    ...opts(isToday),
  })

export const useEntryExit = ({ siteId, range, isToday, pageNumber, pageSize }: Args & { pageNumber: number; pageSize: number }) =>
  useQuery({
    queryKey: ['entry-exit', siteId, range.fromUtc, range.toUtc, pageNumber, pageSize],
    queryFn: ({ signal }) => getEntryExit({ siteId: siteId!, ...range, pageNumber, pageSize }, signal),
    enabled: !!siteId,
    ...opts(isToday),
  })
