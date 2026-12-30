import { useLayoutEffect, useRef } from 'react'
import { prefersReducedMotion } from '../lib/motion'

/**
 * For the box around the current step of a wizard: a later step comes in from the right, an earlier one
 * from the left. The box itself stays, so nothing inside it is built again or loses its state.
 */
export function useStepSlide<T extends HTMLElement>(step: number) {
  const ref = useRef<T>(null)
  const shown = useRef(step)

  useLayoutEffect(() => {
    const way = Math.sign(step - shown.current)
    shown.current = step
    if (!way || prefersReducedMotion()) return
    ref.current?.animate?.(
      { opacity: [0, 1], transform: [`translateX(${way * 24}px)`, 'none'] },
      { duration: 400, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    )
  }, [step])

  return ref
}
