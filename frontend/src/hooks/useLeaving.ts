import { useEffect, useRef } from 'react'
import { usePresence } from 'motion/react'

/** Longest wait for a leaving animation, e.g. when the tab is in the background. */
const PATIENCE_MS = 700

/**
 * For an element inside `<AnimatePresence>`: keeps it on the page until it has left. Put `leaving` on the
 * element as `data-leaving`; the stylesheet says how it goes away, with a transition on the element itself
 * (what moves inside it doesn't hold it up; `patience` is the longest wait). `remove` lets the caller decide how it is taken out in the end.
 */
export function useLeaving<T extends HTMLElement>(
  remove: (done: () => void) => void = (done) => done(),
  patience = PATIENCE_MS,
) {
  const ref = useRef<T>(null)
  const [isPresent, safeToRemove] = usePresence()
  const finish = useRef(() => {})
  useEffect(() => {
    finish.current = () => remove(() => safeToRemove?.())
  })

  useEffect(() => {
    if (isPresent) return
    const moving = (ref.current?.getAnimations?.() ?? []).filter((a) => a instanceof CSSTransition)
    if (!moving.length) {
      finish.current()
      return
    }
    let done = false
    const leave = () => {
      if (!done) finish.current()
      done = true
    }
    const timer = window.setTimeout(leave, patience)
    void Promise.allSettled(moving.map((a) => a.finished)).then(leave)
    return () => {
      done = true
      window.clearTimeout(timer)
    }
  }, [isPresent, patience])

  return { ref, leaving: !isPresent }
}
