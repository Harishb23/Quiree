import { describe, expect, it } from 'vitest'
import { kpis, offerValue } from '@/features/business/insights'
import { brandShades, luminance, onBrandText } from '@/lib/color'
import { facts, formatDate, formatDateRange, formatDateTime, formatMoney, formatTime, formatYearRange, groupBy, groupDigits, initials, plural, toLines } from '@/lib/format'
import { delta, formatCount, niceMax, relativeTime, summarize } from '@/lib/insights'
import { emptyModeForm, previewModeFromForm, toPayload, validateMode } from '@/lib/forms/modeForm'
import { passwordProblem } from '@/lib/passwords'
import type { AnalyticsTotals, Review } from '@/types/business'

describe('numbers and dates', () => {
  it('use Indian grouping and the rupee sign', () => {
    expect(groupDigits(1234567)).toBe('12,34,567')
    expect(groupDigits(-1000)).toBe('-1,000')
    expect(formatMoney(129950)).toBe('₹1,299.50')
    expect(formatMoney(29900)).toBe('₹299')
    expect(formatMoney(1000, 'USD')).toBe('$10')
    expect(plural(1, 'visitor')).toBe('1 visitor')
    expect(plural(1200, 'visitor')).toBe('1,200 visitors')
  })

  it('shorten only large numbers', () => {
    expect([999, 9999, 12900, 99999, 150000, 30000000].map(formatCount)).toEqual(['999', '9,999', '12.9K', '1L', '1.5L', '3Cr'])
  })

  it('write dates the same way on every phone', () => {
    expect(formatDate('2026-09-05')).toBe('5 Sept 2026')
    expect(formatDateTime('2026-12-25T18:05:00')).toBe('25 Dec 2026, 6:05 pm')
    expect(formatTime('00:30')).toBe('12:30 am')
    expect(formatTime('nonsense')).toBe('')
    expect(formatDate('nonsense')).toBe('')
    expect(formatDateRange('2020-01-01', null, true)).toBe('Jan 2020 – Present')
    expect(formatYearRange(2015, 2019)).toBe('2015 – 2019')
  })

  it('say how long ago something happened', () => {
    const now = new Date('2026-12-25T12:00:00Z')
    const before = (seconds: number) => relativeTime(new Date(now.getTime() - seconds * 1000).toISOString(), now)
    expect([10, 60, 600, 3600, 86400, 3 * 86400].map(before)).toEqual(['just now', '1 minute ago', '10 minutes ago', '1 hour ago', 'yesterday', '3 days ago'])
    expect(before(60 * 86400)).toBe(formatDate(new Date(now.getTime() - 60 * 86400_000).toISOString()))
  })
})

describe('texts', () => {
  it('break only between facts', () => {
    expect(facts('2 modes', null, false, '1 business')).toBe('2\u00a0modes · 1\u00a0business')
  })

  it('split into lines, groups and initials', () => {
    expect(toLines('- One\n• Two\n\nThree')).toEqual(['One', 'Two', 'Three'])
    expect(initials('asha  raman kumar')).toBe('AR')
    expect(groupBy([{ c: 'A' }, { c: null }, { c: 'A' }], (x) => x.c)).toEqual([
      { name: 'A', items: [{ c: 'A' }, { c: 'A' }] },
      { name: 'Skills', items: [{ c: null }] },
    ])
  })
})

describe('statistics', () => {
  it('compare with the period before', () => {
    expect(delta(0, 0).kind).toBe('none')
    expect(delta(5, 0).kind).toBe('new')
    expect(delta(1234, 1000)).toMatchObject({ kind: 'up', percent: 23 })
    expect(delta(50, 100)).toMatchObject({ kind: 'down', percent: 50 })
    expect(delta(100, 100)).toMatchObject({ kind: 'flat', percent: 0 })
  })

  it('average only approved reviews', () => {
    const review = (rating: number, status: Review['status']) => ({ rating, status }) as Review
    expect(summarize([review(5, 'Approved'), review(4, 'Approved'), review(1, 'Pending'), review(1, 'Hidden')])).toEqual({ average: 4.5, count: 2, distribution: [0, 0, 0, 1, 1] })
    expect(summarize([])).toEqual({ average: 0, count: 0, distribution: [0, 0, 0, 0, 0] })
  })

  it('give charts a clean top value', () => {
    expect([0, 4, 5, 7, 13, 42, 180].map(niceMax)).toEqual([4, 4, 6, 10, 20, 50, 200])
  })

  it('pair every headline number with the period before', () => {
    const totals = { qrScans: 5, uniqueVisitors: 4, profileViews: 3, productViews: 2, whatsAppClicks: 1, callClicks: 0, websiteClicks: 0, directionsClicks: 0, shareClicks: 0, enquiries: 6 } as AnalyticsTotals
    const rows = kpis(totals, { ...totals, qrScans: 2 })
    expect(rows[0]).toMatchObject({ key: 'qrScans', value: 5, previous: 2 })
    expect(rows.at(-1)).toMatchObject({ key: 'enquiries', value: 6 })
  })

  it('describe an offer in a few words', () => {
    expect(offerValue({ discountPercent: 20, discountAmountInPaise: null })).toBe('20% off')
    expect(offerValue({ discountPercent: null, discountAmountInPaise: 15000 })).toBe('₹150 off')
    expect(offerValue({ discountPercent: null, discountAmountInPaise: null })).toBeNull()
  })
})

describe('business colours', () => {
  const contrast = (a: string, b: string) => (Math.max(luminance(a), luminance(b)) + 0.05) / (Math.min(luminance(a), luminance(b)) + 0.05)

  it('always leave text readable', () => {
    for (const brand of ['#6B3FA0', '#FFE066', '#000000', '#FFFFFF', '#2E7D32', '#D4A94F']) {
      const shades = brandShades(brand)
      expect(contrast(shades.on, brand), `text on ${brand}`).toBeGreaterThanOrEqual(4.5)
      expect(contrast(shades.ink, '#FFFFFF'), `${brand} as text`).toBeGreaterThanOrEqual(4.5)
    }
    expect(onBrandText('#6B3FA0')).toBe('#FFFFFF')
  })
})

describe('profile modes', () => {
  it('clean what was typed before saving', () => {
    const form = { ...emptyModeForm('Developer'), modeName: ' Developer ', website: 'example.com', designation: ' ', socialLinks: [{ platform: 'GitHub' as const, url: 'github.com/me' }] }
    const payload = toPayload(form)
    expect(payload).toMatchObject({ modeName: 'Developer', website: 'https://example.com', designation: null, socialLinks: [{ platform: 'GitHub', url: 'https://github.com/me' }] })
    expect(validateMode(payload)).toEqual({})
  })

  it('point at the exact field that needs attention', () => {
    const errors = validateMode({
      ...toPayload(emptyModeForm()),
      modeName: 'x',
      contactEmail: 'nope',
      workExperiences: [{ title: '', company: '', location: null, startDate: '2024-01-01', endDate: '2023-01-01', isCurrent: false, description: null, responsibilities: null }],
    })
    expect(Object.keys(errors).sort()).toEqual(['contactEmail', 'modeName', 'workExperiences.0.company', 'workExperiences.0.endDate', 'workExperiences.0.title'])
  })

  it('preview unsaved text with the owner’s details filled in', () => {
    const mode = previewModeFromForm(toPayload(emptyModeForm()), undefined, 'minimal-personal')
    expect(mode).toMatchObject({ id: 'preview', templateKey: 'minimal-personal', contact: { email: null } })
  })
})

describe('passwords', () => {
  it('follow the website’s rule', () => {
    expect(passwordProblem('short1')).toMatch(/8 characters/)
    expect(passwordProblem('onlyletters')).toMatch(/number/)
    expect(passwordProblem('letters123')).toBeNull()
  })
})
