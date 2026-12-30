import { useLayoutEffect, useRef } from 'react'
import { NavigationType, type Location } from 'react-router-dom'

/** One entry of the browser history: a page, and how the visitor came to it. */
export interface Entry {
  key: string
  path: string
  hash: string
  /** By the back or forward button. */
  returning: boolean
}

export const entryOf = (location: Location, type: NavigationType): Entry => ({
  key: location.key,
  path: location.pathname,
  hash: location.hash,
  returning: type === NavigationType.Pop,
})

/** How long a page that is still loading may take to become long enough. */
const PATIENCE_MS = 4000

/** How far down the visitor was, by history entry. */
const places = new Map<string, number>()
/** The entry whose page is on the screen. */
let here = ''

/**
 * Where a page starts: a new one at its top or at the #section of the link, and "back" leads to where the visitor
 * was. The layouts do this instead of the browser, which would scroll while the old page is still fading out.
 */
export function usePlace(entry: Entry) {
  const { key, path, hash, returning } = entry
  const shown = useRef<{ now: Entry; before?: Entry } | null>(null)

  // As a layout effect, so that the page that goes has tidied up before the next one arrives.
  useLayoutEffect(() => {
    const note = () => places.set(here, window.scrollY)
    window.addEventListener('scroll', note, { passive: true })
    return () => {
      window.removeEventListener('scroll', note)
      history.scrollRestoration = 'auto' // pages without a layout leave it to the browser
    }
  }, [])

  useLayoutEffect(() => {
    if (shown.current?.now.key !== key) shown.current = { now: entry, before: shown.current?.now }
    const before = shown.current.before
    const newPage = before?.path !== path
    const last = returning ? places.get(key) : undefined
    here = key
    history.scrollRestoration = 'manual'

    if (newPage && last) return returnTo(last)
    if (newPage) window.scrollTo({ top: 0, behavior: 'instant' })
    const section = hash ? document.getElementById(hash.slice(1)) : null
    if (last !== undefined) window.scrollTo({ top: last })
    else if (section) section.scrollIntoView({ behavior: 'smooth' })
    else if (!newPage && before.hash !== hash) window.scrollTo({ top: 0 })
    places.set(key, window.scrollY)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- everything else belongs to the key
  }, [key])
}

/** Goes there at once, or as soon as the page has grown long enough. The visitor's own scrolling comes first. */
function returnTo(top: number) {
  const go = () => {
    window.scrollTo({ top, behavior: 'instant' })
    if (Math.abs(window.scrollY - top) < 2) stop()
  }
  const sizes = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(go)
  const timer = window.setTimeout(stop, PATIENCE_MS)
  const own = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const
  function stop() {
    sizes?.disconnect()
    window.clearTimeout(timer)
    own.forEach((type) => window.removeEventListener(type, stop))
  }
  own.forEach((type) => window.addEventListener(type, stop, { passive: true }))
  sizes?.observe(document.body)
  go()
  return stop
}
