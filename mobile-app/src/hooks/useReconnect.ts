import { useEffect } from 'react'
import { AppState } from 'react-native'
import { authApi } from '@/api/endpoints'
import { useOnline } from '@/lib/connection'

const EVERY = 8000

/** While the server can't be reached, asks again every few seconds. Any answer brings the open pages back to life. */
export function useReconnect() {
  const online = useOnline()
  useEffect(() => {
    if (online) return
    const ask = () => {
      if (AppState.currentState === 'active') authApi.me(6000).catch(() => {})
    }
    const timer = setInterval(ask, EVERY)
    const sub = AppState.addEventListener('change', ask)
    return () => {
      clearInterval(timer)
      sub.remove()
    }
  }, [online])
}
