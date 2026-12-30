import { describe, expect, it } from 'vitest'
import { profileProgress, shopProgress } from '@/lib/nextSteps'
import { appWords } from '@/lib/words'
import type { Profile } from '@/types/api'

const blank: Profile = { fullName: 'Asha Raman', photoUrl: null, email: null, mobile: null, location: null, website: null, summary: null, socialLinks: [], updatedAt: '2026-12-01T10:00:00Z' }
const complete: Profile = { ...blank, photoUrl: '/a.jpg', email: 'a@b.c', mobile: '+91 1', location: 'Chennai', summary: 'Hello.', socialLinks: [{ platform: 'LinkedIn', url: 'https://linkedin.com/in/a' }] }

describe('next steps of a profile', () => {
  it('count the same eight things as the server', () => {
    expect(profileProgress(blank, 0)).toMatchObject({ done: 1, total: 8 })
    expect(profileProgress(blank, 0).steps).toHaveLength(7)
    expect(profileProgress(complete, 1)).toEqual({ steps: [], done: 8, total: 8 })
  })

  it('start with the first card and then lead right to the empty field', () => {
    const steps = profileProgress({ ...complete, photoUrl: null, mobile: '  ' }, 0).steps
    expect(steps.map((s) => s.href)).toEqual(['/personal/mode/new', '/personal/profile?focus=photo', '/personal/profile?focus=mobile'])
  })
})

describe('next steps of a shop', () => {
  it('lead to the step or tab where the missing part is added', () => {
    const { steps, done, total } = shopProgress(['Business logo', 'Address', 'Opening hours', 'Website or social links', 'At least one product or service', 'Gallery photos', 'Publish your profile'], '/manage/b1')
    expect(steps.map((s) => s.href)).toEqual([
      '/manage/b1/profile?step=1',
      '/manage/b1/profile?step=2',
      '/manage/b1/profile?step=3',
      '/manage/b1/profile?step=4',
      '/manage/b1/catalogue?view=products',
      '/manage/b1/catalogue?view=gallery',
      '/manage/b1/profile?step=5',
    ])
    expect([done, total]).toEqual([3, 10])
  })

  it('still show something the app doesn’t know yet', () => {
    expect(shopProgress(['Delivery area'], '/manage/b1').steps[0]).toMatchObject({ title: 'Delivery area', href: '/manage/b1/profile' })
  })
})

describe('words', () => {
  it('turn the server’s terms into the app’s', () => {
    expect(appWords('Your Free plan allows up to 2 profile modes. Upgrade to add more.')).toBe('Your Free plan allows up to 2 cards. Upgrade to add more.')
    expect(appWords('Profile mode not found.')).toBe('Card not found.')
    expect(appWords('All premium personal templates')).toBe('All premium personal designs')
    expect(appWords('You already have a profile mode named "Model".')).toBe('You already have a card named "Model".')
    expect(appWords('You can own up to 5 business profiles.')).toBe('You can own up to 5 business pages.')
    expect(appWords('Business storefront templates require the Business tier.')).toBe('Business page designs require the Business tier.')
  })

  it('leave everything else alone', () => {
    expect(appWords('Modern Glass, dark mode, templated')).toBe('Modern Glass, dark mode, templated')
  })
})
