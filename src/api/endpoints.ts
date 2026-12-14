import { api } from './client'
import type {
  BucketResponse,
  DemographicsBucket,
  DwellResponse,
  EntryExitResponse,
  FootfallResponse,
  OccupancyBucket,
  RangeRequest,
  Site,
} from './types'

export const login = (email: string, password: string) =>
  api<{ token: string }>('/api/auth/login', { method: 'POST', body: { email, password }, auth: false })

export const getSites = () => api<Site[]>('/api/sites')

const post = <T>(path: string) => (body: RangeRequest, signal?: AbortSignal) =>
  api<T>(path, { method: 'POST', body, signal })

export const getFootfall = post<FootfallResponse>('/api/analytics/footfall')
export const getDwell = post<DwellResponse>('/api/analytics/dwell')
export const getOccupancy = post<BucketResponse<OccupancyBucket>>('/api/analytics/occupancy')
export const getDemographics = post<BucketResponse<DemographicsBucket>>('/api/analytics/demographics')

export const getEntryExit = (
  body: RangeRequest & { pageSize: number; pageNumber: number },
  signal?: AbortSignal,
) => api<EntryExitResponse>('/api/analytics/entry-exit', { method: 'POST', body, signal })
