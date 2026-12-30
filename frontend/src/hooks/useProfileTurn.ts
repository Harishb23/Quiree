import { useCallback, useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { prefersReducedMotion } from '../lib/motion'

type WithTransition = Document & { startViewTransition?: (update: () => Promise<void>) => { finished: Promise<void> } }

/** Time for the new screen to be painted into the picture the browser takes of it. */
const SETTLE_MS = 60
const PATIENCE_MS = 600
/** Marks the full profile in the history. Another page load has another mark, so every scan begins with the introduction. */
const THIS_VISIT = Math.round(performance.timeOrigin)

/**
 * Introduction ⇄ full profile. The full profile is its own step in the browser history, so the Back button of a phone
 * returns to the introduction. It opens as a circle growing from the pressed button and closes into it again
 * (styles: `[data-profile-turn]` in PublicProfilePage.module.scss); browsers without view transitions just switch.
 */
export function useProfileTurn() {
  const location = useLocation()
  const navigate = useNavigate()
  const full = (location.state as { fullProfile?: number } | null)?.fullProfile === THIS_VISIT
  const shown = useRef<(() => void) | null>(null)

  useLayoutEffect(() => {
    shown.current?.()
    shown.current = null
  }, [full])

  const turn = useCallback((direction: 'open' | 'close', go: () => void, from?: HTMLElement) => {
    const doc = document as WithTransition
    if (!doc.startViewTransition || prefersReducedMotion()) return go()
    const root = document.documentElement
    if (from) {
      const r = from.getBoundingClientRect()
      const x = r.left + r.width / 2
      const y = r.top + r.height / 2
      // Just far enough to reach the farthest corner, so that the circle is seen growing all the way.
      const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
      root.style.setProperty('--turn-x', `${Math.round(x)}px`)
      root.style.setProperty('--turn-y', `${Math.round(y)}px`)
      root.style.setProperty('--turn-reach', `${Math.ceil(reach)}px`)
    }
    root.dataset.profileTurn = direction
    const transition = doc.startViewTransition(
      () =>
        new Promise<void>((resolve) => {
          const patience = window.setTimeout(resolve, PATIENCE_MS)
          shown.current = () => {
            window.clearTimeout(patience)
            window.setTimeout(resolve, SETTLE_MS)
          }
          go()
        }),
    )
    const done = () => {
      delete root.dataset.profileTurn
    }
    transition.finished.then(done, done)
  }, [])

  const open = useCallback(
    (button: HTMLElement) => turn('open', () => navigate(location.pathname + location.search, { state: { fullProfile: THIS_VISIT } }), button),
    [turn, navigate, location.pathname, location.search],
  )
  const close = useCallback(() => turn('close', () => navigate(-1)), [turn, navigate])

  return { full, open, close }
}
