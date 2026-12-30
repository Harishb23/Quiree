import { act, fireEvent, render } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation, useNavigate, useNavigationType, type NavigateFunction } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { entryOf, usePlace } from './usePlace'

let navigate: NavigateFunction
function Layout() {
  navigate = useNavigate()
  usePlace(entryOf(useLocation(), useNavigationType()))
  return null
}

const site = () =>
  render(
    <MemoryRouter>
      <Routes>
        <Route path="*" element={<Layout />} />
      </Routes>
    </MemoryRouter>,
  )

/** jsdom has no layout: this page is as long as `pageEnd` says. */
let pageEnd = 5000
const scrollTo = (top: number) => {
  Object.defineProperty(window, 'scrollY', { value: Math.min(top, pageEnd), configurable: true })
  fireEvent.scroll(window)
}

describe('usePlace', () => {
  let grow: () => void
  beforeEach(() => {
    pageEnd = 5000
    scrollTo(0)
    window.scrollTo = vi.fn((to: ScrollToOptions) => scrollTo(to.top ?? 0)) as unknown as typeof window.scrollTo
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(sizeChanged: () => void) {
          grow = sizeChanged
        }
        observe() {}
        disconnect() {
          grow = () => {}
        }
      },
    )
  })
  afterEach(() => vi.unstubAllGlobals())

  it('starts a new page at its top and goes back to where the visitor was', async () => {
    site()
    scrollTo(3000)
    await act(async () => navigate('/about'))
    expect(window.scrollY).toBe(0)
    scrollTo(400)
    await act(async () => navigate(-1))
    expect(window.scrollY).toBe(3000)
    await act(async () => navigate(1))
    expect(window.scrollY).toBe(400)
  })

  it('stays where it is when only the search part of the address changes', async () => {
    site()
    scrollTo(800)
    await act(async () => navigate('/?category=2'))
    await act(async () => navigate('/?category=3', { replace: true }))
    expect(window.scrollY).toBe(800)
    await act(async () => navigate('/about'))
    await act(async () => navigate(-1))
    expect(window.scrollY).toBe(800)
  })

  it('waits for a page that is still loading, unless the visitor scrolls', async () => {
    site()
    scrollTo(3000)
    await act(async () => navigate('/about'))
    pageEnd = 500
    await act(async () => navigate(-1))
    expect(window.scrollY).toBe(500)
    pageEnd = 5000
    grow()
    expect(window.scrollY).toBe(3000)

    await act(async () => navigate('/about'))
    pageEnd = 500
    await act(async () => navigate(-1))
    fireEvent.wheel(window)
    pageEnd = 5000
    grow()
    expect(window.scrollY).toBe(500)
  })
})
