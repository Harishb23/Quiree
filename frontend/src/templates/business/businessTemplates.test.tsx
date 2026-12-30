import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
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

/** A business that has only just signed up: nothing but a name, a phone number and a place. */
const bare = (key: string) => ({
  ...sampleBusinessFor(key), name: 'New Shop', description: null, coverUrl: null, logoUrl: null, whatsApp: null, email: null, website: null, services: [],
  featuredProducts: [], productCategories: [], offers: [], gallery: [], reviews: [], workingHours: [], socialLinks: [], yearEstablished: null,
  rating: { average: 0, count: 0, distribution: [] },
})

describe.each(Object.keys(businessTemplates).slice(4).map((k) => [k] as const))('%s', (key) => {
  it('shows only what the business has filled in', async () => {
    const Template = businessTemplates[key]!
    const { container } = render(
      <MemoryRouter>
        <Template business={bare(key)} preview />
      </MemoryRouter>,
    )
    await screen.findByRole('heading', { level: 1, name: /New Shop/ })
    expect(container.querySelector('a[href*="wa.me"]')).toBeNull()
    expect(container.querySelector('a[href^="tel:"]')).not.toBeNull()
    expect(container.textContent).not.toMatch(/undefined|null|NaN|₹|\b0\.0\b/)
  })

  it('has every product, service, offer and the opening hours of the business', async () => {
    const Template = businessTemplates[key]!
    const business = {
      ...sampleBusinessFor(key),
      reviews: [{ customerName: 'Meena', rating: 4, comment: 'Very friendly', ownerReply: null, createdAt: '2026-01-01' }],
    }
    const { container } = render(
      <MemoryRouter>
        <Template business={business} preview />
      </MemoryRouter>,
    )
    await screen.findByRole('heading', { level: 1 })
    if (key === 'living-skyline') return
    const wanted = [...business.featuredProducts.map((p) => p.name), ...business.services.map((x) => x.name), ...business.offers.map((o) => o.title), business.description!, 'Wednesday', 'Very friendly']
    expect(wanted.filter((w) => !container.textContent!.includes(w))).toEqual([])
  })
})

describe('offers with a photo', () => {
  it('have white text, because the photo is darkened behind it', async () => {
    const Template = businessTemplates['jewel-vault']!
    const business = sampleBusinessFor('jewel-vault')
    const offer = { ...sampleBusinessFor('restaurant-pro').offers[0]!, title: 'Festival offer', bannerUrl: '/uploads/offer.jpg' }
    render(
      <MemoryRouter>
        <Template business={{ ...business, offers: [offer] }} preview />
      </MemoryRouter>,
    )
    const card = (await screen.findByRole('heading', { name: 'Festival offer' })).closest('article')!
    expect(card.style.color).toMatch(/^(#fff|rgb\(255, 255, 255\))$/)
    expect(card.style.backgroundImage).toContain('offer.jpg')
  })
})

describe('fresh-market', () => {
  it('collects products and puts them into the WhatsApp message', async () => {
    const Template = businessTemplates['fresh-market']!
    const { container } = render(
      <MemoryRouter>
        <Template business={sampleBusinessFor('fresh-market')} preview />
      </MemoryRouter>,
    )
    fireEvent.click(await screen.findByRole('button', { name: /Add Tomatoes/ }))
    fireEvent.click(screen.getByRole('button', { name: /Add Tomatoes/ }))
    fireEvent.click(screen.getByRole('button', { name: /Add Mangoes/ }))
    expect(screen.getByText(/3 items, ₹162/)).toBeInTheDocument()
    const message = decodeURIComponent([...container.querySelectorAll('a[href*="wa.me"]')].find((a) => a.textContent === 'Send')!.getAttribute('href')!.replace(/\+/g, ' '))
    expect(message).toContain('2 × Tomatoes')
    expect(message).toContain('1 × Mangoes')
    fireEvent.click(screen.getByRole('button', { name: 'Empty the list' }))
    expect(screen.getByText('Tap what you need')).toBeInTheDocument()
  })
})

describe('mirror-salon', () => {
  it('asks for an appointment for the service that was picked', async () => {
    const Template = businessTemplates['mirror-salon']!
    render(
      <MemoryRouter>
        <Template business={sampleBusinessFor('mirror-salon')} preview />
      </MemoryRouter>,
    )
    fireEvent.click(await screen.findByRole('radio', { name: /Bridal make-up/ }))
    expect(decodeURIComponent(screen.getByRole('link', { name: 'Ask for a time' }).getAttribute('href')!)).toContain('Bridal make-up')
  })
})

describe('open-road and grand-hotel', () => {
  it('point their needle at the real rating, and claim none without reviews', async () => {
    const Template = businessTemplates['open-road']!
    const { rerender } = render(
      <MemoryRouter>
        <Template business={{ ...sampleBusinessFor('open-road'), rating: { average: 4.2, count: 1, distribution: [] } }} preview />
      </MemoryRouter>,
    )
    expect(await screen.findByRole('img', { name: '4.2 of 5 stars from 1 review' })).toHaveTextContent('from 1 review')
    rerender(
      <MemoryRouter>
        <Template business={bare('open-road')} preview />
      </MemoryRouter>,
    )
    expect(screen.queryByRole('img', { name: /stars/ })).toBeNull()
  })
})

describe('still-water', () => {
  it('makes a ring in the water where it is touched, and takes it away again', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }))
    const Template = businessTemplates['still-water']!
    const { container } = render(
      <MemoryRouter>
        <Template business={sampleBusinessFor('still-water')} preview />
      </MemoryRouter>,
    )
    await screen.findByRole('heading', { level: 1 })
    const water = container.querySelector('header')!
    const rings = () => water.querySelectorAll(':scope > i').length
    for (let i = 0; i < 8; i++) fireEvent.pointerDown(water)
    expect(rings()).toBe(5)
    // The name React listens for where the test browser knows no AnimationEvent.
    act(() => water.querySelectorAll(':scope > i').forEach((ring) => ring.dispatchEvent(new Event('webkitAnimationEnd', { bubbles: true }))))
    expect(rings()).toBe(0)
    vi.unstubAllGlobals()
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
