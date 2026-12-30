import { prefersReducedMotion } from './motion'

/**
 * Ref for bars and charts that should only start to grow once they are on the screen: the element is marked
 * `data-wait` at once and `data-seen` as soon as a part of it is visible. The `until-seen` styles hold the
 * animations inside it at their first frame until then. Nothing waits without motion.
 */
export function whenSeen(el: HTMLElement | null) {
  if (!el || typeof IntersectionObserver === 'undefined' || prefersReducedMotion()) return
  el.setAttribute('data-wait', '')
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return
    el.setAttribute('data-seen', '')
    io.disconnect()
  })
  io.observe(el)
  return () => io.disconnect()
}
