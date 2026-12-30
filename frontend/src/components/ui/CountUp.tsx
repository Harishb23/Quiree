import { useLayoutEffect, useRef } from 'react'
import { prefersReducedMotion } from '../../lib/motion'

const plain = (n: number) => n.toLocaleString('en-IN')

/**
 * A number that counts up once it comes into view and moves on to the new value whenever it changes. It writes
 * the digits itself, so nothing is re-rendered while it runs. Without motion it is just the number.
 */
export function CountUp({
  value,
  format = plain,
  step = 1,
  duration = 900,
}: {
  value: number
  format?: (n: number) => string
  /** The number moves in steps of this size, e.g. 100 for amounts in paise that are shown in rupees. */
  step?: number
  duration?: number
}) {
  const ref = useRef<HTMLDataElement>(null)
  /** What is on the screen at the moment. */
  const current = useRef(0)
  const text = format(value)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined' || prefersReducedMotion()) {
      current.current = value
      return
    }
    const write = () => {
      el.textContent = current.current === value ? text : format(Math.round(current.current / step) * step)
    }
    let frame = 0
    const run = () => {
      const from = current.current
      const start = performance.now()
      const step = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - start) / duration))
        current.current = t < 1 ? from + (value - from) * (1 - (1 - t) ** 3) : value
        write()
        if (t < 1) frame = requestAnimationFrame(step)
      }
      frame = requestAnimationFrame(step)
    }
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return
      io.disconnect()
      run()
    })
    write()
    io.observe(el)
    return () => {
      cancelAnimationFrame(frame)
      io.disconnect()
    }
    // `text` stands for `format`, which is often a new function on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, value, step, duration])

  // <data>, not <span>: cards often style every span inside them.
  return (
    <data ref={ref} value={value} style={{ fontVariantNumeric: 'tabular-nums' }}>
      {text}
    </data>
  )
}
