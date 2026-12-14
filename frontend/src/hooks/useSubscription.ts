import { useCallback, useEffect, useState } from 'react'
import { subscriptionApi } from '../api/endpoints'
import { getErrorMessage } from '../api/client'
import type { SubscriptionStatusInfo } from '../types/api'

let cache: { value: SubscriptionStatusInfo; at: number } | null = null
const listeners = new Set<(s: SubscriptionStatusInfo) => void>()

/** Call after a purchase/cancellation so every screen shows the new plan. */
export function publishSubscription(status: SubscriptionStatusInfo) {
  cache = { value: status, at: Date.now() }
  listeners.forEach((l) => l(status))
}

/** The signed-in user's subscription (shared, briefly cached). Entitlements here are for display only. */
export function useSubscription() {
  const [status, setStatus] = useState<SubscriptionStatusInfo | null>(cache?.value ?? null)
  const [error, setError] = useState<string | null>(null)
  const reload = useCallback(async () => {
    try {
      setError(null)
      publishSubscription(await subscriptionApi.status())
    } catch (e) {
      setError(getErrorMessage(e))
    }
  }, [])
  useEffect(() => {
    listeners.add(setStatus)
    if (!cache || Date.now() - cache.at > 60_000) void reload()
    return () => {
      listeners.delete(setStatus)
    }
  }, [reload])
  return { status, entitlements: status?.entitlements ?? null, error, reload }
}
