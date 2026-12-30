import { useEffect, useRef, useState, type RefObject } from 'react'
import { whenIdle, whenStill } from '../../lib/idle'
import { prefersReducedMotion } from '../../lib/motion'

/**
 * True once the element has been on screen (immediately true when motion is reduced).
 * With `replay` it turns false again when the element has left the screen completely.
 */
export function useInView<T extends HTMLElement>({ replay = false } = {}) {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(
    () => typeof IntersectionObserver === 'undefined' || prefersReducedMotion(),
  )
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined' || prefersReducedMotion()) return
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1]!
        if (entry.intersectionRatio >= 0.3) {
          setInView(true)
          if (!replay) io.disconnect()
        } else if (!entry.isIntersecting) setInView(false)
      },
      { threshold: [0, 0.3] },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [replay])
  return { ref, inView }
}

/** False while the element is completely out of the window, so that nothing has to move there. */
export function useOnScreen<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [onScreen, setOnScreen] = useState(true)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver((entries) => setOnScreen(entries[entries.length - 1]!.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return { ref, onScreen }
}

/** Sets `--rx` / `--ry` (-1…1) on the element from the pointer position, for a 3D tilt. Fine pointers only. */
export function usePointerTilt<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion() || !window.matchMedia?.('(pointer: fine)').matches) return
    let frame = 0
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect()
        el.style.setProperty('--ry', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3))
        el.style.setProperty('--rx', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3))
      })
    }
    const onLeave = () => {
      cancelAnimationFrame(frame)
      el.style.setProperty('--rx', '0')
      el.style.setProperty('--ry', '0')
    }
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(frame)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
    }
  }, [])
  return ref
}

/**
 * The mouse moves what is behind the hero: `[data-light]` follows it, `[data-depth="20"]` moves up to 20 px the
 * other way, like something further away. Mouse only; the stylesheet smooths the way.
 */
export function usePointerLayers(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current
    if (!el || prefersReducedMotion() || !window.matchMedia?.('(pointer: fine)').matches) return
    const lights = el.querySelectorAll<HTMLElement>('[data-light]')
    const layers = el.querySelectorAll<HTMLElement>('[data-depth]')
    let frame = 0
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect()
        const x = e.clientX - r.left
        const y = e.clientY - r.top
        for (const light of lights) {
          light.style.translate = `${x.toFixed()}px ${y.toFixed()}px`
          light.dataset.light = 'on'
        }
        for (const layer of layers) {
          const depth = Number(layer.dataset.depth)
          layer.style.translate = `${((0.5 - x / r.width) * 2 * depth).toFixed(1)}px ${((0.5 - y / r.height) * 2 * depth).toFixed(1)}px`
        }
      })
    }
    const onLeave = () => {
      cancelAnimationFrame(frame)
      for (const light of lights) light.dataset.light = ''
      for (const layer of layers) layer.style.translate = ''
    }
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(frame)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
    }
  }, [root])
}

/** Buttons in the row lean a few pixels towards the mouse; `--cx` / `--cy` say where on the button it is. */
export function useMagnet<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useEffect(() => {
    const row = ref.current
    if (!row || prefersReducedMotion() || !window.matchMedia?.('(pointer: fine)').matches) return
    let held: HTMLElement | null = null
    const release = () => {
      if (held) held.style.translate = ''
      held = null
    }
    const onMove = (e: PointerEvent) => {
      const button = (e.target as Element).closest<HTMLElement>('a, button')
      if (button !== held) release()
      if (!button) return
      held = button
      const r = button.getBoundingClientRect()
      const x = e.clientX - r.left
      const y = e.clientY - r.top
      button.style.setProperty('--cx', `${x.toFixed()}px`)
      button.style.setProperty('--cy', `${y.toFixed()}px`)
      button.style.translate = `${((x - r.width / 2) * 0.07).toFixed(1)}px ${((y - r.height / 2) * 0.16).toFixed(1)}px`
    }
    row.addEventListener('pointermove', onMove)
    row.addEventListener('pointerleave', release)
    return () => {
      release()
      row.removeEventListener('pointermove', onMove)
      row.removeEventListener('pointerleave', release)
    }
  }, [])
  return ref
}

/** Scales the element horizontally (0…1) with page scroll progress. */
export function useScrollProgress<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let frame = 0
    const update = () => {
      frame = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      el.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])
  return ref
}

/** Loads what moves with the scroll position (GSAP) once the page stands and the browser has time for it. */
export function useScrollEffects(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (prefersReducedMotion() || typeof ResizeObserver === 'undefined') return
    let stop: (() => void) | undefined
    let gone = false
    const cancel = whenIdle(() => {
      import('./scrollEffects').then(
        ({ startScrollEffects }) => {
          if (gone) return
          // GSAP measures the page by scrolling it for an instant, which would end a scroll that is under way.
          stop = whenStill(() => {
            if (root.current) stop = startScrollEffects(root.current)
          })
        },
        () => {}, // without them the page simply stands still while scrolling
      )
    }, 600)
    return () => {
      gone = true
      cancel()
      stop?.()
    }
  }, [root])
}
