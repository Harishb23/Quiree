import { useCallback, useEffect, useRef } from 'react'
import { AppState } from 'react-native'
import { useFocusEffect } from 'expo-router'

/**
 * Keeps owner-facing lists current while their screen is open: refetches when the app comes back to the front and
 * every `intervalMs` while the screen is visible. Refreshes are silent: a failed one keeps what is on screen.
 */
export function useAutoRefresh<T>(fetcher: () => Promise<T>, onData: (data: T) => void, { intervalMs = 30_000, enabled = true }: { intervalMs?: number; enabled?: boolean } = {}) {
  // Refs so the latest fetcher (current filters / page) is used without restarting timers.
  const latest = useRef({ fetcher, onData })
  useEffect(() => {
    latest.current = { fetcher, onData }
  })
  const seen = useRef(false)

  useFocusEffect(
    useCallback(() => {
      if (!enabled) return
      let inFlight = false
      let cancelled = false

      const refresh = async () => {
        if (inFlight || AppState.currentState !== 'active') return
        inFlight = true
        try {
          const data = await latest.current.fetcher()
          if (!cancelled) latest.current.onData(data)
        } catch {
          // Keep showing what we have; the next tick will try again.
        } finally {
          inFlight = false
        }
      }

      // Coming back to this screen shows fresh data straight away.
      if (seen.current) void refresh()
      seen.current = true
      const timer = setInterval(refresh, intervalMs)
      const sub = AppState.addEventListener('change', (s) => s === 'active' && void refresh())
      return () => {
        cancelled = true
        clearInterval(timer)
        sub.remove()
      }
    }, [intervalMs, enabled]),
  )
}
