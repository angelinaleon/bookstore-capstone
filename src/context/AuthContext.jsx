import { useCallback, useMemo, useState } from 'react'
import { AuthContext } from './contexts.js'
import { mockUser } from '../data/users.js'
import { parseSession } from '../utils/session.js'
import { readJSON, removeItem, writeJSON } from '../utils/storage.js'

export const SESSION_KEY = 'bookstore.session.v1'

const isNonEmptyString = (v) => typeof v === 'string' && v.trim() !== ''

/** Builds the lightweight session user for an email. The password is never kept. */
function buildSession(email) {
  if (email.toLowerCase() === mockUser.email.toLowerCase()) {
    return { id: mockUser.id, name: mockUser.name, email: mockUser.email }
  }
  const localPart = email.split('@')[0] || email
  const name = localPart.charAt(0).toUpperCase() + localPart.slice(1)
  return { id: `user-${email.toLowerCase()}`, name, email }
}

/**
 * Mock authentication: any non-empty email and password is accepted. There is no backend,
 * so this provides no real security. Only `{ id, name, email }` is persisted.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => parseSession(readJSON(SESSION_KEY)))

  const login = useCallback((email, password) => {
    const cleanEmail = typeof email === 'string' ? email.trim() : ''
    if (!cleanEmail || !isNonEmptyString(password)) {
      return { ok: false, error: 'Email and password are required.' }
    }
    const session = buildSession(cleanEmail)
    writeJSON(SESSION_KEY, session)
    setUser(session)
    return { ok: true }
  }, [])

  const logout = useCallback(() => {
    removeItem(SESSION_KEY)
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, isAuthenticated: user !== null, login, logout }),
    [user, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
