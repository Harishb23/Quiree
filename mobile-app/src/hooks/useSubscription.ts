import { useCallback, useEffect, useState } from 'react'
import { getErrorMessage } from '@/api/client'
import { subscriptionApi } from '@/api/endpoints'
import { localCache } from '@/lib/localCache'
import type { SubscriptionStatusInfo } from '@/types/api'

const KEPT = 'subscription'
let cache: { value: SubscriptionStatusInfo; at: number } | null = null
const listeners = new Set<(s: SubscriptionStatusInfo | null) => void>()

/** Call after a purchase/cancellation so every screen shows the new plan. */
export function publishSubscription(status: SubscriptionStatusInfo) {
  cache = { value: status, at: Date.now() }
  localCache.set(KEPT, status)
  listeners.forEach((l) => l(status))
}

/** Forget the plan when someone signs out, so the next account never sees it. */
export function clearSubscription() {
  cache = null
  listeners.forEach((l) => l(null))
}

/** The signed-in user's subscription (shared, briefly cached). Entitlements here are for display only. */
export function useSubscription() {
  const [status, setStatus] = useState<SubscriptionStatusInfo | null>(() => cache?.value ?? localCache.get<SubscriptionStatusInfo>(KEPT) ?? null)
  const [error, setError] = useState<string | null>(null)
  const load = useCallback(() => subscriptionApi.status().then(publishSubscription, (e: unknown) => setError(getErrorMessage(e))), [])
  useEffect(() => {
    listeners.add(setStatus)
    if (!cache || Date.now() - cache.at > 60_000) void load()
    return () => {
      listeners.delete(setStatus)
    }
  }, [load])
  const reload = useCallback(() => {
    setError(null)
    return load()
  }, [load])
  return { status, entitlements: status?.entitlements ?? null, error, reload }
}
