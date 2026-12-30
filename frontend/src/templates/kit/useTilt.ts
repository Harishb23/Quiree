import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../../lib/motion'

/** Sets `--rx` / `--ry` (-1 … 1) from where the mouse or finger is on the element, and lets go when it leaves. */
export function useTilt<T extends HTMLElement>(disabled?: boolean) {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || disabled || prefersReducedMotion()) return
    let frame = 0
    const set = (x: number, y: number) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        el.style.setProperty('--ry', x.toFixed(3))
        el.style.setProperty('--rx', y.toFixed(3))
      })
    }
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      if (!r.width || !r.height) return
      const at = (value: number) => Math.max(-1, Math.min(1, value * 2 - 1))
      set(at((e.clientX - r.left) / r.width), at((e.clientY - r.top) / r.height))
    }
    const onLeave = () => set(0, 0)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    el.addEventListener('pointercancel', onLeave)
    return () => {
      cancelAnimationFrame(frame)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      el.removeEventListener('pointercancel', onLeave)
    }
  }, [disabled])
  return ref
}
