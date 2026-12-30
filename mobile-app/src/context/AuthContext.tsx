import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { errorStatus, isOffline, onUnauthorized } from '@/api/client'
import { authApi } from '@/api/endpoints'
import { clearSubscription } from '@/hooks/useSubscription'
import { drafts } from '@/lib/drafts'
import { clearHomeWidget } from '@/lib/homeWidget'
import { localCache } from '@/lib/localCache'
import { recents } from '@/lib/recents'
import { clearSavedQr, saveQr } from '@/lib/savedQr'
import { hasRunOut } from '@/lib/session'
import { tokenStorage } from '@/lib/tokenStorage'
import type { AuthResponse, CurrentUser, RegisterRequest } from '@/types/api'

/** offline: a saved session exists, but this phone knows nothing about its owner yet and the server can't be reached. */
type Status = 'loading' | 'authenticated' | 'anonymous' | 'offline'

interface AuthContextValue {
  status: Status
  user: CurrentUser | null
  /** Whose session ran out on this phone. They get a short "welcome back" instead of the start page. */
  last: CurrentUser | null
  /** Has only just signed up, and hasn't been shown around yet. */
  isNew: boolean
  greeted: () => void
  login: (email: string, password: string) => Promise<CurrentUser>
  register: (request: RegisterRequest) => Promise<CurrentUser>
  logout: () => Promise<void>
  /** "That's not me": deletes what this phone kept of the last person. */
  forget: () => void
  /** Tries to restore the saved session again. */
  retry: () => Promise<void>
  refreshUser: () => Promise<void>
  updateUser: (patch: Partial<CurrentUser>) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

const USER = 'user'
const lastUser = () => localCache.get<CurrentUser>(USER) ?? null

/** Everything on this phone that belongs to one person. What was scanned before the very first sign-in is kept. */
function forgetPerson(known = true) {
  tokenStorage.clear()
  clearSubscription()
  clearSavedQr()
  clearHomeWidget()
  localCache.clear()
  void drafts.forgetAll()
  if (known) void recents.clear()
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(null)
  const [status, setStatus] = useState<Status>('loading')
  const [last, setLast] = useState<CurrentUser | null>(null)
  const [isNew, setIsNew] = useState(false)
  /** Counts sign-ins and sign-outs, so that an answer to an earlier question can't change the present one. */
  const turn = useRef(0)

  const enter = useCallback((next: CurrentUser) => {
    localCache.set(USER, next)
    setUser(next)
    setLast(null)
    setStatus('authenticated')
  }, [])

  const leave = useCallback(() => {
    turn.current++
    setUser(null)
    setLast(lastUser())
    setIsNew(false)
    setStatus('anonymous')
  }, [])

  // Someone this phone knows gets in at once, and the server is asked meanwhile. It decides whether the session is valid.
  const restore = useCallback(async () => {
    const at = ++turn.current
    const [token] = await Promise.all([tokenStorage.restore(), localCache.restore()])
    const known = lastUser()
    if (!token) return leave()
    if (known && hasRunOut(token)) {
      setLast(known)
      setStatus('anonymous')
    } else if (known) enter(known)
    try {
      // Without a known user the splash screen is up until this answers, so it can't take long.
      const now = await authApi.me(12_000)
      if (at === turn.current) enter(now)
    } catch (e) {
      if (at !== turn.current || errorStatus(e) === 401) return
      // Losing signal must not sign anyone out; an account that is gone or blocked does.
      if (isOffline(e) || (errorStatus(e) ?? 500) >= 500) {
        if (!known) setStatus('offline')
        return
      }
      forgetPerson()
      leave()
    }
  }, [enter, leave])

  useEffect(() => {
    const start = setTimeout(() => void restore(), 0)
    return () => clearTimeout(start)
  }, [restore])

  // The session ran out. The QR code stays on the phone: it has to work at that very moment, too.
  useEffect(
    () =>
      onUnauthorized(() => {
        clearSubscription()
        leave()
      }),
    [leave],
  )

  useEffect(() => {
    if (user && user.role !== 'Admin' && user.accountType === 'Personal') saveQr({ url: user.publicUrl, slug: user.publicSlug, name: user.fullName })
  }, [user])

  const accept = useCallback(
    (res: AuthResponse) => {
      turn.current++
      const before = lastUser()
      if (before?.id !== res.user.id) forgetPerson(!!before)
      tokenStorage.set(res.accessToken)
      clearSubscription()
      enter(res.user)
      return res.user
    },
    [enter],
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      last,
      isNew,
      greeted: () => setIsNew(false),
      login: async (email, password) => accept(await authApi.login(email, password)),
      register: async (request) => {
        const res = await authApi.register(request)
        setIsNew(true)
        return accept(res)
      },
      logout: async () => {
        try {
          await authApi.logout()
        } catch {
          /* token may already be invalid - signing out on this phone is what matters */
        }
        forgetPerson()
        leave()
      },
      forget: () => {
        forgetPerson()
        leave()
      },
      retry: async () => {
        setStatus('loading')
        await restore()
      },
      refreshUser: async () => enter(await authApi.me()),
      updateUser: (patch) => {
        const next = lastUser()
        if (next) enter({ ...next, ...patch })
      },
    }),
    [status, user, last, isNew, accept, enter, leave, restore],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
