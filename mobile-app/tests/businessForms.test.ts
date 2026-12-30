import { describe, expect, it } from 'vitest'
import { defaultWorkingHours, emptyBusinessForm } from '@/lib/business'
import { applyMondayToWeekdays, stepOf, toGoOnline, toPayload, validateAll, validateSlug, validateStep } from '@/lib/forms/businessForm'
import { emptyCampaign, isoToLocalInput, localInputToIso, qrContrastProblem, validateCampaign } from '@/lib/forms/campaignForm'
import { validateContact } from '@/lib/forms/contactForm'
import { validateEnquiry } from '@/lib/forms/enquiryForm'

describe('business profile steps', () => {
  it('needs a name and category, and checks contact details', () => {
    const errors = validateStep(1, { ...emptyBusinessForm(), phone: 'call me', email: 'nope', yearEstablished: 1700 })
    expect(Object.keys(errors).sort()).toEqual(['categoryId', 'email', 'name', 'phone', 'yearEstablished'])
    expect(validateStep(1, { ...emptyBusinessForm(), name: 'Sole Street', categoryId: 1, phone: '+91 98765 43210' })).toEqual({})
  })

  it('needs both coordinates together and a safe map link', () => {
    expect(validateStep(2, { ...emptyBusinessForm(), latitude: 13.08 })).toHaveProperty('latitude')
    expect(validateStep(2, { ...emptyBusinessForm(), mapsUrl: 'javascript:alert(1)' })).toHaveProperty('mapsUrl')
    expect(validateStep(2, { ...emptyBusinessForm(), latitude: 13.08, longitude: 80.27, mapsUrl: 'maps.app.goo.gl/x' })).toEqual({})
  })

  it('rejects open days without real hours, and the same special date twice', () => {
    const closed = { date: '2030-01-01', isClosed: true, opens: null, closes: null, note: null }
    const errors = validateStep(3, {
      ...emptyBusinessForm(),
      workingHours: defaultWorkingHours().map((h) => (h.day === 'Monday' ? { ...h, opens: '10:00', closes: '10:00' } : h)),
      specialHours: [closed, { ...closed }],
    })
    expect(errors).toHaveProperty('hours.Monday')
    expect(errors).toHaveProperty('special.1')
  })

  it('accepts plain domains but not unsafe links, and checks the look', () => {
    expect(validateStep(4, { ...emptyBusinessForm(), website: 'yourshop.com' })).toEqual({})
    expect(validateStep(4, { ...emptyBusinessForm(), socialLinks: [{ platform: 'Instagram', label: null, url: 'javascript:x' }] })).toHaveProperty('social.0')
    expect(Object.keys(validateStep(5, { ...emptyBusinessForm(), brandColor: 'purple', featuredSections: [] })).sort()).toEqual(['brandColor', 'featuredSections'])
  })

  it('finds the first step that needs attention', () => {
    expect(validateAll({ ...emptyBusinessForm(), name: 'Sole Street', categoryId: 1, latitude: 13 }).step).toBe(2)
    expect(validateAll({ ...emptyBusinessForm(), name: 'Sole Street', categoryId: 1 })).toEqual({ step: null, errors: {} })
  })

  it('trims what was typed and completes links', () => {
    expect(toPayload({ ...emptyBusinessForm(), name: '  Sole Street ', website: 'solestreet.in' })).toMatchObject({ name: 'Sole Street', website: 'https://solestreet.in' })
  })

  it('has the same rules for custom links as the server', () => {
    expect(validateSlug('sole-street')).toBeNull()
    for (const bad of ['ab', '-bad', 'double--hyphen']) expect(validateSlug(bad)).not.toBeNull()
  })

  it('copies Monday’s hours to the other weekdays only', () => {
    const hours = applyMondayToWeekdays(defaultWorkingHours().map((h) => (h.day === 'Monday' ? { ...h, opens: '09:30', closes: '18:00' } : h)))
    expect(hours.find((h) => h.day === 'Friday')).toMatchObject({ opens: '09:30', closes: '18:00' })
    expect(hours.find((h) => h.day === 'Saturday')).toMatchObject({ opens: '10:00' })
  })
})

describe('going online', () => {
  it('needs one way to reach the shop and its city', () => {
    expect(Object.keys(toGoOnline(emptyBusinessForm()))).toEqual(['phone', 'city'])
    expect(toGoOnline({ ...emptyBusinessForm(), whatsApp: '+91 98765 43210', city: 'Chennai' })).toEqual({})
    expect(Object.keys(toGoOnline({ ...emptyBusinessForm(), email: 'a@b.co', city: ' ' }))).toEqual(['city'])
  })

  it('finds the step a field is on, also for the names the server uses', () => {
    expect(['phone', 'city', 'hours.Monday', 'SocialLinks[0].Url', 'BrandColor', 'nothing'].map(stepOf)).toEqual([1, 2, 3, 4, 5, null])
  })
})

describe('QR campaigns', () => {
  it('need a name, and a product or offer when they open one', () => {
    expect(validateCampaign({ ...emptyCampaign(), name: '' }).name).toBeTruthy()
    expect(validateCampaign({ ...emptyCampaign(), name: 'Box', destination: 'Product' }).targetId).toMatch(/product/)
    expect(validateCampaign({ ...emptyCampaign(), name: 'Box', destination: 'Product', targetId: 'p1' })).toEqual({})
  })

  it('refuse colours that phones can’t scan', () => {
    expect(qrContrastProblem('#FFFFFF', '#000000')).toMatch(/dark code colour/)
    expect(qrContrastProblem('#BBBBBB', '#FFFFFF')).toMatch(/too similar/)
    expect(qrContrastProblem('#30243D', '#FFFFFF')).toBeNull()
  })

  it('can’t end in the past', () => {
    const now = new Date('2026-11-18T12:00:00Z')
    expect(validateCampaign({ ...emptyCampaign(), name: 'x', expiresAt: '2026-11-18T11:00:00Z' }, now).expiresAt).toBeTruthy()
    expect(validateCampaign({ ...emptyCampaign(), name: 'x', expiresAt: '2026-11-19T11:00:00Z' }, now).expiresAt).toBeUndefined()
  })

  it('keep the chosen local time when saved and opened again', () => {
    expect(isoToLocalInput(localInputToIso('2026-12-31T21:30'))).toBe('2026-12-31T21:30')
    expect(localInputToIso('')).toBeNull()
  })
})

describe('messages', () => {
  it('checks the contact form', () => {
    expect(Object.keys(validateContact({ name: '', email: 'not-an-email', phone: '', subject: '', message: '' })).sort()).toEqual(['email', 'message', 'name', 'subject'])
    const ok = { name: 'Al', email: 'a@b.co', phone: '', subject: 'Hey', message: '0123456789' }
    expect(validateContact(ok)).toEqual({})
    expect(validateContact({ ...ok, phone: 'abc' }).phone).toBeDefined()
  })

  it('checks the enquiry form: one way to reply is enough', () => {
    const base = { customerName: 'Ravi', phone: '', email: '', subject: 'Cake', message: 'For Saturday', related: '' }
    expect(validateEnquiry(base).phone).toMatch(/phone number or email/)
    expect(validateEnquiry({ ...base, email: 'ravi@example.com' })).toEqual({})
    expect(validateEnquiry({ ...base, phone: '+91 90000 00021' })).toEqual({})
  })
})
