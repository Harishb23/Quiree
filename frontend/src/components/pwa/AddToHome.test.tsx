import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { ToastProvider } from '../ui/Toast'
import { AddToHome } from './AddToHome'

const show = () =>
  render(
    <ToastProvider>
      <AddToHome name="Blossom" path="/business/blossom" />
    </ToastProvider>,
  )

afterEach(() => {
  delete (window as { quireeAddHome?: () => void }).quireeAddHome
})

it('explains the steps where the browser has no one-tap way', () => {
  show()
  fireEvent.click(screen.getByRole('button', { name: 'Add to Home Screen' }))
  expect(screen.getByRole('dialog')).toBeInTheDocument()
})

it('leaves it to the Quiree app when shown there', () => {
  const add = vi.fn()
  ;(window as { quireeAddHome?: () => void }).quireeAddHome = add
  show()
  fireEvent.click(screen.getByRole('button', { name: 'Add to Home Screen' }))
  expect(add).toHaveBeenCalledOnce()
  expect(screen.queryByRole('dialog')).toBeNull()
})
