import { describe, expect, it } from 'vitest'
import { suitsAccount } from '@/lib/entitlements'
import { cardDesigns, fillBlanks, freeName, splitCard, startCard, validateCard } from '@/lib/forms/cardForm'
import { previewModeFromForm } from '@/lib/forms/modeForm'
import type { Profile, TemplateInfo } from '@/types/api'

const empty: Profile = { fullName: 'Asha Raman', photoUrl: null, email: null, mobile: null, location: null, website: null, summary: null, socialLinks: [], updatedAt: '' }
const known: Profile = {
  ...empty,
  email: 'asha@example.com',
  mobile: '+91 90000 11111',
  location: 'Chennai',
  website: 'https://asha.example',
  summary: 'Designer',
  socialLinks: [{ platform: 'LinkedIn', url: 'https://linkedin.com/in/asha' }],
}

describe('freeName', () => {
  it('uses the name of the role, with a number when it is taken', () => {
    expect(freeName('General', [])).toBe('Professional')
    expect(freeName('General', ['professional '])).toBe('Professional 2')
    expect(freeName('General', ['Professional', 'Professional 2'])).toBe('Professional 3')
  })
})

describe('splitCard', () => {
  it('puts everything on the first card into the profile', () => {
    const form = { ...startCard(empty, 'Developer'), designation: 'Full Stack Developer', mobile: ' +91 98765 43210 ', website: 'asha.dev', socialLinks: [{ platform: 'GitHub' as const, url: 'github.com/asha' }] }
    const { profile, profileChanged, mode } = splitCard(form, empty, true)
    expect(profileChanged).toBe(true)
    expect(profile).toMatchObject({ fullName: 'Asha Raman', mobile: '+91 98765 43210', website: 'https://asha.dev', email: null })
    expect(profile.socialLinks).toEqual([{ platform: 'GitHub', url: 'https://github.com/asha' }])
    // The card itself takes these details from the profile.
    expect(mode).toMatchObject({ modeName: 'Software Developer', designation: 'Full Stack Developer', contactPhone: null, website: null, socialLinks: [], isPublished: true })
  })

  it('does not touch the profile when nothing about the person was changed', () => {
    const { profileChanged, mode } = splitCard({ ...startCard(known, 'General', ['Other']), companyName: 'Studio' }, known, false)
    expect(profileChanged).toBe(false)
    expect(mode).toMatchObject({ companyName: 'Studio', contactPhone: null, contactEmail: null, summary: null, socialLinks: [] })
  })

  it('keeps different details of a later card to that card', () => {
    const form = { ...startCard(known, 'HR', ['Other']), mobile: '+91 80000 22222', socialLinks: [...known.socialLinks, { platform: 'WhatsApp' as const, url: 'https://wa.me/918000022222' }] }
    const { profile, profileChanged, mode } = splitCard(form, known, false)
    expect(profileChanged).toBe(false)
    expect(profile.mobile).toBe(known.mobile)
    expect(mode.contactPhone).toBe('+91 80000 22222')
    expect(mode.socialLinks).toEqual([{ platform: 'WhatsApp', url: 'https://wa.me/918000022222' }])
  })

  it('fills gaps in the profile from a later card', () => {
    const { profile, profileChanged, mode } = splitCard({ ...startCard(empty, 'HR', ['Other']), email: 'hr@example.com' }, empty, false)
    expect(profileChanged).toBe(true)
    expect(profile.email).toBe('hr@example.com')
    expect(mode.contactEmail).toBeNull()
  })

  it('shows on the card what was typed, whichever part it is saved in', () => {
    const form = { ...startCard(known, 'HR', ['Other']), mobile: '+91 80000 22222', location: 'Madurai' }
    const { profile, mode } = splitCard(form, known, false)
    expect(previewModeFromForm(mode, { ...known, ...profile }, '').contact).toEqual({ phone: '+91 80000 22222', location: 'Madurai', email: known.email, website: known.website })
  })
})

describe('validateCard', () => {
  it('accepts a card with only a name', () => expect(validateCard(startCard(empty, 'General'))).toEqual({}))
  it('names each mistake by its field and link row', () => {
    const form = { ...startCard(empty, 'General'), fullName: ' ', mobile: '12', email: 'x@', website: 'not a site', socialLinks: [{ platform: 'GitHub' as const, url: '' }, { platform: 'YouTube' as const, url: 'no good' }] }
    expect(Object.keys(validateCard(form)).sort()).toEqual(['email', 'fullName', 'mobile', 'socialLinks.1', 'website'])
  })
})

it('shows examples only where nothing was typed', () => {
  const { mode } = splitCard({ ...startCard(empty, 'General'), companyName: 'Studio' }, empty, true)
  const shown = fillBlanks(previewModeFromForm(mode, empty, ''))
  expect(shown).toMatchObject({ designation: 'Your job title', companyName: 'Studio' })
  expect(shown.contact.phone).toBe('Your phone')
})

it('lists the standard design first and locked ones last', () => {
  const t = (key: string, extra: Partial<TemplateInfo> = {}): TemplateInfo => ({ id: 1, key, name: key, description: '', isPremium: false, isLocked: false, ...extra })
  const all = [t('gold', { isPremium: true, isLocked: true }), t('plain'), t('shop', { audience: 'Business' }), t('paid', { isPremium: true }), t('standard')]
  expect(cardDesigns(all, 'standard').map((x) => x.key)).toEqual(['standard', 'plain', 'paid', 'gold'])
})

it('offers only designs of the own kind of account, but keeps the one in use', () => {
  const t = (key: string, extra: Partial<TemplateInfo> = {}): TemplateInfo => ({ id: 1, key, name: key, description: '', isPremium: false, isLocked: false, audience: 'Personal', ...extra })
  const all = [t('standard'), t('company', { category: 'business' }), t('shop', { audience: 'Business', category: 'restaurant' })]
  expect(cardDesigns(all, 'standard').map((x) => x.key)).toEqual(['standard'])
  expect(cardDesigns(all, 'standard', 'company').map((x) => x.key)).toEqual(['standard', 'company'])
  expect(all.filter((x) => suitsAccount(x, true)).map((x) => x.key)).toEqual(['shop'])
})
