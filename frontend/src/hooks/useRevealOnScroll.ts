import { useLayoutEffect, type RefObject } from 'react'
import { prefersReducedMotion } from '../lib/motion'

/**
 * Scroll-reveal for every `[data-reveal]` element inside `root`. Adds `readyClass` to the root (which
 * hides not-yet-revealed elements via CSS) and marks each element `data-shown` once it enters the
 * viewport. Without IntersectionObserver or with reduced motion, nothing is hidden at all.
 */
export function useRevealOnScroll(root: RefObject<HTMLElement | null>, readyClass: string) {
  // Before the first paint, so content at the top of a page doesn't flash before it slides in.
  useLayoutEffect(() => {
    const el = root.current
    if (!el || typeof IntersectionObserver === 'undefined' || prefersReducedMotion()) return
    el.classList.add(readyClass)
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.setAttribute('data-shown', '')
          io.unobserve(entry.target)
        }
      },
      // By the top edge, not by a share of the height: a very long section would never show that much of itself.
      // At most 80px, so that on a very tall screen nothing at the end of the page is left waiting.
      { rootMargin: `0px 0px -${Math.min(80, Math.round(window.innerHeight / 10))}px 0px` },
    )
    // Only our own markers: the profile templates shown on these pages use data-reveal="in" / "out" for themselves.
    const observeAll = () =>
      el
        .querySelectorAll('[data-reveal=""]:not([data-shown]), [data-reveal="group"]:not([data-shown])')
        .forEach((node) => io.observe(node))
    observeAll()
    // Content that mounts later (e.g. plans loaded from the API) is picked up too.
    const mo = new MutationObserver(observeAll)
    mo.observe(el, { childList: true, subtree: true })
    return () => {
      io.disconnect()
      mo.disconnect()
      el.classList.remove(readyClass)
    }
  }, [root, readyClass])
}
