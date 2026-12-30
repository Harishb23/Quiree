import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { RollingText } from './RollingText'

describe('RollingText', () => {
  it('shows only the current value as text and rolls the previous one out of view', () => {
    const { container, rerender } = render(<RollingText value="₹199" />)
    expect(screen.getByText('₹199')).toBeInTheDocument()
    expect(container.querySelector('[data-previous]')).toBeNull()

    rerender(<RollingText value="₹1,990" />)
    expect(container).toHaveTextContent(/^₹1,990$/)
    expect(container.querySelector('[data-previous]')).toHaveAttribute('data-previous', '₹199')

    rerender(<RollingText value="₹199" down />)
    expect(container).toHaveTextContent(/^₹199$/)
    expect(container.querySelector('[data-previous]')).toHaveAttribute('data-previous', '₹1,990')
  })
})
