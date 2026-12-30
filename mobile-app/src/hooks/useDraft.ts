import { useCallback, useEffect, useRef, useState } from 'react'
import { AppState } from 'react-native'
import { drafts } from '@/lib/drafts'

/**
 * Keeps what is being typed on this phone, so a phone call or a closed app never costs anyone their work. A kept text
 * comes back through `restore` when the same form is opened again; `restored` is then true.
 * Call `forget` once it is saved, or when the person wants to start again.
 */
export function useDraft<T>({ name, base, value, changed, restore }: {
  name: string
  /** The form as it was opened (or last saved), as text. */
  base: string
  /** Must stay the same object for as long as nothing changes. */
  value: T
  changed: boolean
  restore: (value: T) => void
}): { restored: boolean; forget: () => void } {
  const [ready, setReady] = useState(false)
  const [restored, setRestored] = useState(false)
  const now = useRef({ name, base, value, changed, restore, ready })
  useEffect(() => {
    now.current = { name, base, value, changed, restore, ready }
  })
  /** Given up on purpose: it isn't kept again unless something in it changes. */
  const dropped = useRef<T | null>(null)

  useEffect(() => {
    let gone = false
    void drafts.load<T>(now.current.name, now.current.base).then((kept) => {
      if (gone) return
      if (kept != null) {
        now.current.restore(kept)
        setRestored(true)
      }
      setReady(true)
    })
    return () => {
      gone = true
    }
  }, [])

  const keep = useCallback(() => {
    const at = now.current
    if (!at.ready) return
    if (at.changed && at.value !== dropped.current) void drafts.save(at.name, at.base, at.value)
    else void drafts.forget(at.name)
  }, [])

  useEffect(() => {
    if (!ready) return
    const timer = setTimeout(keep, 500)
    return () => clearTimeout(timer)
  }, [ready, value, base, changed, keep])

  // Leaving the page or the app doesn't wait for the pause in typing.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => state !== 'active' && keep())
    return () => {
      sub.remove()
      keep()
    }
  }, [keep])

  const forget = useCallback(() => {
    setRestored(false)
    dropped.current = now.current.value
    void drafts.forget(now.current.name)
  }, [])

  return { restored, forget }
}
