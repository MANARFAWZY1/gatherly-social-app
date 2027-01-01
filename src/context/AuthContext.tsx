import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { TOKEN_STORAGE_KEY, UNAUTHORIZED_EVENT } from '../api/client'
import { fetchProfile, signIn as apiSignIn, signUp as apiSignUp } from '../api/auth'
import type { SignInInput, SignUpInput } from '../api/auth'
import type { User } from '../types'

type Status = 'loading' | 'ready'

interface AuthContextValue {
  user: User | null
  token: string | null
  status: Status
  signIn: (input: SignInInput) => Promise<void>
  signUp: (input: SignUpInput) => Promise<void>
  signOut: () => void
  refreshUser: () => Promise<void>
  replaceToken: (token: string) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

function readStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY)
  } catch {
    return null
  }
}

function storeToken(token: string | null) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token)
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY)
    }
  } catch {
    // Private-mode browsers can refuse localStorage; the session then lives in memory only.
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => readStoredToken())
  const [user, setUser] = useState<User | null>(null)
  const [status, setStatus] = useState<Status>('loading')

  const signOut = useCallback(() => {
    storeToken(null)
    setToken(null)
    setUser(null)
    setStatus('ready')
  }, [])

  const refreshUser = useCallback(async () => {
    const profile = await fetchProfile()
    setUser(profile)
  }, [])

  const replaceToken = useCallback((nextToken: string) => {
    storeToken(nextToken)
    setToken(nextToken)
  }, [])

  // Restore the session on first load.
  useEffect(() => {
    let active = true

    if (!token) {
      setUser(null)
      setStatus('ready')
      return () => {
        active = false
      }
    }

    setStatus('loading')
    fetchProfile()
      .then((profile) => {
        if (active) setUser(profile)
      })
      .catch(() => {
        if (active) {
          storeToken(null)
          setToken(null)
          setUser(null)
        }
      })
      .finally(() => {
        if (active) setStatus('ready')
      })

    return () => {
      active = false
    }
  }, [token])

  // The API rejected the stored token: drop the session.
  useEffect(() => {
    const handleUnauthorized = () => {
      signOut()
    }
    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized)
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized)
  }, [signOut])

  const signIn = useCallback(async (input: SignInInput) => {
    const session = await apiSignIn(input)
    storeToken(session.token)
    setToken(session.token)
    setUser(session.user)
    try {
      const profile = await fetchProfile()
      setUser(profile)
    } catch {
      // The basic user object from the sign-in response is enough to keep going.
    }
    setStatus('ready')
  }, [])

  const signUp = useCallback(async (input: SignUpInput) => {
    const session = await apiSignUp(input)
    storeToken(session.token)
    setToken(session.token)
    setUser(session.user)
    setStatus('ready')
  }, [])

  const value = useMemo(
    () => ({ user, token, status, signIn, signUp, signOut, refreshUser, replaceToken }),
    [user, token, status, signIn, signUp, signOut, refreshUser, replaceToken],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside <AuthProvider>')
  }
  return context
}
