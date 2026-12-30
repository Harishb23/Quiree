import type { CSSProperties } from 'react'

/** True when the visitor asked their device for less motion, or when the browser can't tell us. */
export const prefersReducedMotion = () =>
  typeof window === 'undefined' || !window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** The place of an item in its row, for styles that let the items move one after the other. */
export const stagger = (i: number) => ({ '--i': i }) as CSSProperties
