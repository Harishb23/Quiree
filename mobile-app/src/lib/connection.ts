import { useSyncExternalStore } from 'react'

let online = true
const listeners = new Set<() => void>()

/** Whether the server could be reached the last time something was asked. The API client reports it. */
export const connection = {
  isOnline: () => online,
  report(next: boolean) {
    if (next === online) return
    online = next
    listeners.forEach((l) => l())
  },
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
}

export const useOnline = () => useSyncExternalStore(connection.subscribe, connection.isOnline, connection.isOnline)
