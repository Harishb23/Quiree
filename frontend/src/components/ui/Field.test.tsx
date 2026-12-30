import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TextField } from './Field'

describe('field messages', () => {
  it('shows an error, connects it with the input and takes it away again', () => {
    const { rerender } = render(<TextField label="Email" />)
    expect(screen.queryByRole('alert')).toBeNull()

    rerender(<TextField label="Email" error="Enter a valid email." />)
    const input = screen.getByLabelText('Email')
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a valid email.')
    expect(input).toBeInvalid()
    expect(input).toHaveAccessibleDescription('Enter a valid email.')

    rerender(<TextField label="Email" />)
    expect(screen.queryByRole('alert')).toBeNull()
    expect(input).toBeValid()
  })

  it('puts an error in the place of the hint', () => {
    const { rerender } = render(<TextField label="City" hint="Needed before you can publish." />)
    rerender(<TextField label="City" hint="Needed before you can publish." error="Please enter a city." />)
    expect(screen.queryByText('Needed before you can publish.')).toBeNull()
    expect(screen.getByRole('alert')).toHaveTextContent('Please enter a city.')

    rerender(<TextField label="City" hint="Needed before you can publish." />)
    expect(screen.getByText('Needed before you can publish.')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).toBeNull()
  })
})
