import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { login as loginRequest, setUnauthorizedHandler } from '../services/api.js'

const STORAGE_KEY = 'swiftparcel.session'
const SIGNED_OUT = { customer: null, token: null, role: null }

const AuthContext = createContext(null)

function readTokenPayload(token) {
  try {
    return JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
  } catch {
    return null
  }
}

// Tokens last one hour on the server, so an old stored session is dropped before any request fails.
function isExpired(token) {
  const exp = readTokenPayload(token)?.exp
  return typeof exp === 'number' && exp * 1000 <= Date.now()
}

function loadSession() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (stored?.token && !isExpired(stored.token)) return stored
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Corrupted or unavailable storage: start signed out.
  }
  return SIGNED_OUT
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(loadSession)

  const logout = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Storage unavailable; in-memory state is still cleared.
    }
    setSession(SIGNED_OUT)
  }, [])

  const login = useCallback(async (email, password) => {
    const { token, customer } = await loginRequest(email, password)
    const nextSession = {
      token,
      customer,
      role: customer?.role ?? readTokenPayload(token)?.role ?? 'customer',
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession))
    } catch {
      // Storage unavailable; the session lasts until the tab closes.
    }
    setSession(nextSession)
    return nextSession
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(logout)
    return () => setUnauthorizedHandler(null)
  }, [logout])

  // Sign out automatically when the one-hour token runs out while the tab is open.
  useEffect(() => {
    if (!session.token) return undefined
    const exp = readTokenPayload(session.token)?.exp
    if (typeof exp !== 'number') return undefined
    const delay = Math.min(exp * 1000 - Date.now(), 2 ** 31 - 1)
    const timer = setTimeout(logout, Math.max(delay, 0))
    return () => clearTimeout(timer)
  }, [session.token, logout])

  const value = useMemo(
    () => ({
      customer: session.customer,
      token: session.token,
      role: session.role,
      isAuthenticated: Boolean(session.token),
      login,
      logout,
    }),
    [session, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within an AuthProvider')
  return context
}

// Customers book and track parcels; agents and admins work from the lazy-loaded /agent area.
export function getHomePath(role) {
  if (role === 'admin') return '/admin'
  return role === 'agent' ? '/agent' : '/my-parcels'
}
