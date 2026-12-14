import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { tokenStore, UNAUTHORIZED_EVENT } from '../api/client'
import { login as loginRequest } from '../api/endpoints'

interface AuthState {
  token: string | null
  email: string | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

const EMAIL_KEY = 'cms.email'
const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => tokenStore.get())
  const [email, setEmail] = useState<string | null>(() => sessionStorage.getItem(EMAIL_KEY))

  const logout = useCallback(() => {
    tokenStore.clear()
    sessionStorage.removeItem(EMAIL_KEY)
    setToken(null)
    setEmail(null)
  }, [])

  const login = useCallback(async (e: string, password: string) => {
    const { token: t } = await loginRequest(e, password)
    if (!t) throw new Error('Login failed')
    tokenStore.set(t)
    sessionStorage.setItem(EMAIL_KEY, e)
    setToken(t)
    setEmail(e)
  }, [])

  useEffect(() => {
    window.addEventListener(UNAUTHORIZED_EVENT, logout)
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, logout)
  }, [logout])

  const value = useMemo(() => ({ token, email, login, logout }), [token, email, login, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
