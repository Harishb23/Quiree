import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { businessTemplates } from '.'
import { sampleBusinessFor } from '../../content/templateSamples'

vi.mock('../../api/businessApi', () => ({
  publicBusinessApi: { track: vi.fn(), products: vi.fn().mockResolvedValue({ items: [], total: 0, page: 1, pageSize: 48 }), enquire: vi.fn() },
}))

describe.each(Object.keys(businessTemplates).map((k) => [k] as const))('%s storefront', (key) => {
  it('renders the business identity, contact actions and enquiry form', async () => {
    const business = sampleBusinessFor(key)
    const Template = businessTemplates[key]!
    const { container } = render(
      <MemoryRouter>
        <Template business={business} preview />
      </MemoryRouter>,
    )
    await waitFor(() => expect(screen.getByRole('heading', { level: 1, name: new RegExp(business.name) })).toBeInTheDocument())
    expect(container.querySelector('a[href^="tel:"]')).not.toBeNull()
    expect(container.querySelector('a[href*="wa.me"]')).not.toBeNull()
    expect(container.querySelector('form')).not.toBeNull()
  })
})

describe('restaurant-pro', () => {
  it('lists menu items with prices and WhatsApp ordering, and shows offers', async () => {
    const Template = businessTemplates['restaurant-pro']!
    render(
      <MemoryRouter>
        <Template business={sampleBusinessFor('restaurant-pro')} preview />
      </MemoryRouter>,
    )
    expect(await screen.findByText('Edamame')).toBeInTheDocument()
    expect(screen.getByText('₹300')).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: /Order .* on WhatsApp/ }).length).toBeGreaterThan(0)
    expect(screen.getByText('Friday Night Brunch')).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Starters' })).toBeInTheDocument()
  })
})
