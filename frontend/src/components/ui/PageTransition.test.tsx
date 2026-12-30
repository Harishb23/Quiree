import { act, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useNavigate, type NavigateFunction } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PageTransition } from './PageTransition'
import { Modal } from './Surface'

let navigate: NavigateFunction
function Layout() {
  navigate = useNavigate()
  return <PageTransition />
}

const site = () =>
  render(
    <MemoryRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          {/* A page with a closed dialog must not hold up the next page. */}
          <Route index element={<Modal open={false} title="Closed" onClose={() => {}} children={null} />} />
          <Route path="one" element={<h1>One</h1>} />
          <Route path="two" element={<h1>Two</h1>} />
          <Route path="three" element={<h1>Three</h1>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )

const headings = () => screen.queryAllByRole('heading').map((h) => h.textContent)

describe('PageTransition', () => {
  beforeEach(() => {
    window.scrollTo = vi.fn()
  })

  it('shows one page at a time and starts each at its top', async () => {
    site()
    await act(async () => navigate('/one'))
    expect(headings()).toEqual(['One'])

    vi.mocked(window.scrollTo).mockClear()
    await act(async () => navigate('/two'))
    expect(headings()).toEqual(['Two'])
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'instant' })
  })

  it('ends on the last page when links are clicked quickly, and goes back', async () => {
    site()
    await act(async () => navigate('/one'))
    await act(async () => {
      navigate('/two')
      navigate('/three')
    })
    expect(headings()).toEqual(['Three'])
    await act(async () => navigate(-2))
    expect(headings()).toEqual(['One'])
  })
})
