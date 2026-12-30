import { useCallback, useEffect, useRef, useState } from 'react'
import { useFocusEffect } from 'expo-router'
import { getErrorMessage, isOffline } from '@/api/client'
import { connection } from '@/lib/connection'
import { localCache } from '@/lib/localCache'

export interface AsyncState<T> {
  data: T | undefined
  loading: boolean
  error: string | null
  reload: () => Promise<void>
  setData: (value: T | ((prev: T | undefined) => T)) => void
}

/**
 * Runs an async loader on mount (and when deps change) with loading / error state. With `keep`, the answer is also
 * kept on the phone under that name: next time the page opens filled in, and is brought up to date meanwhile.
 */
export function useAsync<T>(loader: () => Promise<T>, deps: unknown[] = [], keep?: string): AsyncState<T> {
  const [data, setData] = useState<T | undefined>(() => (keep ? localCache.get<T>(keep) : undefined))
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  // New inputs start a new load, so the screen shows "loading" in the same frame.
  const [seen, setSeen] = useState(deps)
  if (deps.some((d, i) => !Object.is(d, seen[i]))) {
    setSeen(deps)
    setLoading(true)
    setError(null)
  }
  const latest = useRef({ loader, keep })
  useEffect(() => {
    latest.current = { loader, keep }
  })
  const requestId = useRef(0)
  const missed = useRef(false)

  const run = useCallback(async () => {
    const id = ++requestId.current
    const { loader: load, keep: name } = latest.current
    try {
      const result = await load()
      missed.current = false
      if (name) localCache.set(name, result)
      if (id === requestId.current) setData(result)
    } catch (e) {
      missed.current = isOffline(e)
      if (id === requestId.current) setError(getErrorMessage(e))
    } finally {
      if (id === requestId.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    void run()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  const reload = useCallback(() => {
    setLoading(true)
    setError(null)
    return run()
  }, [run])

  // Whatever couldn't be loaded for lack of internet is fetched by itself once it is back.
  useEffect(
    () =>
      connection.subscribe(() => {
        if (!connection.isOnline() || !missed.current) return
        missed.current = false
        void reload()
      }),
    [reload],
  )

  return { data, loading, error, reload, setData: setData as AsyncState<T>['setData'] }
}

/**
 * Screens stay alive underneath the ones opened on top of them, so call this to pick up changes when the user
 * comes back. The first focus is skipped: the screen has only just loaded.
 */
export function useReloadOnFocus(reload: () => Promise<unknown> | void) {
  const first = useRef(true)
  const latest = useRef(reload)
  useEffect(() => {
    latest.current = reload
  })
  useFocusEffect(
    useCallback(() => {
      if (first.current) first.current = false
      else void latest.current()
    }, []),
  )
}
