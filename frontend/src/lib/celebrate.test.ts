import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { celebrate } from './celebrate'

const layers = () => document.querySelectorAll('[data-confetti]')
const allowMotion = (allowed: boolean) => vi.stubGlobal('matchMedia', () => ({ matches: !allowed }))

describe('celebrate', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    Element.prototype.animate = vi.fn()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    delete (Element.prototype as Partial<Element>).animate
    layers().forEach((l) => l.remove())
  })

  it('shows confetti that ignores clicks and screen readers, then cleans up after itself', () => {
    allowMotion(true)
    celebrate()

    expect(layers()).toHaveLength(1)
    const layer = layers()[0] as HTMLElement
    expect(layer.children.length).toBeGreaterThan(40)
    expect(layer).toHaveAttribute('aria-hidden', 'true')
    expect(layer.style.pointerEvents).toBe('none')

    vi.runAllTimers()
    expect(layers()).toHaveLength(0)
  })

  it('stays away when the visitor prefers less motion', () => {
    allowMotion(false)
    celebrate()
    expect(layers()).toHaveLength(0)
  })
})
