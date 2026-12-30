import { act, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CountUp } from './CountUp'

let reduced = false
let show = () => {}

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('matchMedia', () => ({ matches: reduced }))
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(seen: (entries: { isIntersecting: boolean }[]) => void) {
        show = () => seen([{ isIntersecting: true }])
      }
      observe() {}
      disconnect() {}
    },
  )
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  reduced = false
})

const pass = (ms: number) => act(() => vi.advanceTimersByTime(ms))

describe('CountUp', () => {
  it('waits at zero until it can be seen, counts up and moves on to a new value', () => {
    const { container, rerender } = render(<CountUp value={1250} />)
    expect(container).toHaveTextContent(/^0$/)

    show()
    pass(300)
    const halfway = Number(container.textContent!.replace(/,/g, ''))
    expect(halfway).toBeGreaterThan(0)
    expect(halfway).toBeLessThan(1250)
    pass(900)
    expect(container).toHaveTextContent(/^1,250$/)

    rerender(<CountUp value={1300} />)
    show()
    pass(100)
    expect(Number(container.textContent!.replace(/,/g, ''))).toBeGreaterThanOrEqual(1250)
    pass(1000)
    expect(container).toHaveTextContent(/^1,300$/)
  })

  it('is just the number for visitors who asked for less motion', () => {
    reduced = true
    const { container } = render(<CountUp value={70} format={(n) => `${n}%`} />)
    expect(container).toHaveTextContent(/^70%$/)
  })
})
