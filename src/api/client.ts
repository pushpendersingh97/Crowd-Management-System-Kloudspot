import { API_BASE } from '../config'

const TOKEN_KEY = 'cms.token'
export const UNAUTHORIZED_EVENT = 'cms:unauthorized'

export const tokenStore = {
  get: () => sessionStorage.getItem(TOKEN_KEY),
  set: (t: string) => sessionStorage.setItem(TOKEN_KEY, t),
  clear: () => sessionStorage.removeItem(TOKEN_KEY),
}

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

/** JSON fetch wrapper. Never logs request bodies or tokens. */
export async function api<T>(
  path: string,
  options: { method?: 'GET' | 'POST'; body?: unknown; auth?: boolean; signal?: AbortSignal } = {},
): Promise<T> {
  const { method = 'GET', body, auth = true, signal } = options
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const token = tokenStore.get()
  if (auth && token) headers.Authorization = `Bearer ${token}`

  let res: Response
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    })
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e
    throw new ApiError(0, 'Unable to reach the server. Check your connection.')
  }

  const text = await res.text()
  const data = text ? safeJson(text) : null
  if (!res.ok) {
    const msg =
      (data && typeof data === 'object' && ('errorMessage' in data || 'message' in data || 'error' in data)
        ? String((data as Record<string, unknown>).errorMessage ?? (data as Record<string, unknown>).message ?? (data as Record<string, unknown>).error)
        : null) ?? `Request failed (${res.status})`
    if (res.status === 401 && auth) window.dispatchEvent(new Event(UNAUTHORIZED_EVENT))
    throw new ApiError(res.status, msg)
  }
  return data as T
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}
