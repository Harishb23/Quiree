import { describe, expect, it } from 'vitest'
import { directionsUrl, discountPercent, emptyBusinessForm, formatDuration, fullAddress, hasRole, openState, paiseToRupees, rupeesToPaise, storefrontPath, whatsAppUrl } from '@/lib/business'
import type { WorkingHour } from '@/types/business'

const hours: WorkingHour[] = [
  { day: 'Monday', isClosed: false, opens: '10:00', closes: '20:00' },
  { day: 'Tuesday', isClosed: false, opens: '10:00', closes: '20:00' },
  { day: 'Sunday', isClosed: true, opens: null, closes: null },
]

// 2026-11-16 is a Monday. Times are given in UTC and evaluated in the UTC zone, so they don't depend on this computer.
const at = (iso: string) => new Date(iso)

describe('money', () => {
  it('converts typed rupees to paise and back', () => {
    expect(rupeesToPaise('1,299.50')).toBe(129950)
    expect(rupeesToPaise('₹ 499')).toBe(49900)
    expect(rupeesToPaise('')).toBeNull()
    expect(rupeesToPaise('12.345')).toBeNaN()
    expect(rupeesToPaise('abc')).toBeNaN()
    expect(paiseToRupees(129950)).toBe('1299.50')
    expect(paiseToRupees(49900)).toBe('499')
    expect(paiseToRupees(null)).toBe('')
  })

  it('shows a discount only when there is one', () => {
    expect(discountPercent(100000, 80000)).toBe(20)
    expect(discountPercent(100000, 100000)).toBeNull()
    expect(discountPercent(null, 500)).toBeNull()
  })

  it('writes durations in words', () => {
    expect(formatDuration(90)).toBe('1 hr 30 min')
    expect(formatDuration(45)).toBe('45 min')
    expect(formatDuration(120)).toBe('2 hr')
    expect(formatDuration(null)).toBe('')
  })
})

describe('open now', () => {
  it('is open within today’s hours', () => {
    expect(openState(hours, [], 'UTC', at('2026-11-16T12:00:00Z'))).toEqual({ isOpen: true, label: 'Open · closes 20:00' })
  })

  it('tells when it opens, today or on the next open day', () => {
    expect(openState(hours, [], 'UTC', at('2026-11-16T08:00:00Z'))?.label).toBe('Closed · opens 10:00')
    expect(openState(hours, [], 'UTC', at('2026-11-16T21:00:00Z'))?.label).toBe('Closed · opens Tue 10:00')
  })

  it('lets a special date replace the weekly hours', () => {
    const special = [{ date: '2026-11-16', isClosed: true, opens: null, closes: null, note: 'Diwali' }]
    expect(openState(hours, special, 'UTC', at('2026-11-16T12:00:00Z'))).toEqual({ isOpen: false, label: 'Closed today · Diwali' })
  })

  it('handles shops that close after midnight', () => {
    const late: WorkingHour[] = [{ day: 'Monday', isClosed: false, opens: '18:00', closes: '02:00' }]
    expect(openState(late, [], 'UTC', at('2026-11-16T23:30:00Z'))?.isOpen).toBe(true)
  })

  it('uses the shop’s time zone, not the phone’s', () => {
    // 05:00 UTC is 10:30 in India, so the shop is open there.
    expect(openState(hours, [], 'Asia/Kolkata', at('2026-11-16T05:00:00Z'))?.isOpen).toBe(true)
  })

  it('says nothing when no hours are set', () => {
    expect(openState([], [], 'UTC')).toBeNull()
  })
})

describe('roles', () => {
  it('orders Owner, Manager, Editor', () => {
    expect(hasRole('Owner', 'Manager')).toBe(true)
    expect(hasRole('Manager', 'Manager')).toBe(true)
    expect(hasRole('Editor', 'Manager')).toBe(false)
    expect(hasRole('Manager', 'Owner')).toBe(false)
  })
})

describe('links and addresses', () => {
  const base = { name: 'Bloom', mapsUrl: null, latitude: null, longitude: null, addressLine1: '12 Anna Salai', city: 'Chennai' }

  it('prefers the saved map link, then the coordinates, then a search', () => {
    expect(directionsUrl({ ...base, mapsUrl: 'https://maps.app.goo.gl/x' })).toBe('https://maps.app.goo.gl/x')
    expect(directionsUrl({ ...base, latitude: 13.08, longitude: 80.27 })).toContain('destination=13.08,80.27')
    expect(directionsUrl(base)).toContain(encodeURIComponent('Bloom, 12 Anna Salai, Chennai'))
    expect(directionsUrl({ ...base, name: undefined, addressLine1: null, city: null })).toBeNull()
  })

  it('builds WhatsApp links from formatted numbers', () => {
    expect(whatsAppUrl('+91 98765-43210', 'Hi there')).toBe('https://wa.me/919876543210?text=Hi%20there')
  })

  it('joins only the address parts that exist', () => {
    expect(fullAddress({ addressLine1: '12 Anna Salai', addressLine2: null, city: 'Chennai', state: 'TN', postalCode: '600002', country: 'India' })).toBe('12 Anna Salai, Chennai, TN, 600002 India')
  })

  it('opens the right part of the storefront for each QR destination', () => {
    expect(storefrontPath({ slug: 'spice-route', destination: 'Profile', targetId: null })).toBe('/business/spice-route')
    expect(storefrontPath({ slug: 'spice-route', destination: 'Product', targetId: 'p1' })).toBe('/business/spice-route?open=product&id=p1')
    expect(storefrontPath({ slug: 'spice-route', destination: 'Reviews', targetId: null })).toBe('/business/spice-route?open=reviews')
  })
})

describe('a new business', () => {
  it('starts with sensible defaults', () => {
    const form = emptyBusinessForm()
    expect(form.workingHours).toHaveLength(7)
    expect(form.workingHours.find((h) => h.day === 'Sunday')?.isClosed).toBe(true)
    expect(form.featuredSections).toContain('products')
    expect(form.brandColor).toMatch(/^#[0-9A-F]{6}$/i)
  })
})
