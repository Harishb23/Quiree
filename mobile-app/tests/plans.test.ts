import { describe, expect, it } from 'vitest'
import { filterTemplates } from '@/features/templates/filters'
import { hasFeature, meetsTier, templateTier, tierOf } from '@/lib/entitlements'
import { durationFor, toPlanForm, toPlanPayload, toTemplateForm, toTemplatePayload, validatePlanForm, validateTemplateForm } from '@/lib/forms/adminForms'
import { charge, groupPlans, planFor, yearlySaving } from '@/lib/plans'
import type { Entitlements, Plan, TemplateInfo } from '@/types/api'

const plan = (id: number, code: string, tier: Plan['tier'], interval: Plan['billingInterval'], paise: number): Plan => ({
  id,
  code,
  name: code,
  description: '',
  priceInPaise: paise,
  currency: 'INR',
  durationDays: interval === 'Yearly' ? 365 : interval === 'Monthly' ? 30 : 0,
  maxModes: tier === 'Free' ? 2 : 10,
  allowsPremiumTemplates: tier !== 'Free',
  tier,
  billingInterval: interval,
})

const plans = [
  plan(1, 'free', 'Free', 'None', 0),
  plan(2, 'pro-monthly', 'Pro', 'Monthly', 29900),
  plan(3, 'pro-yearly', 'Pro', 'Yearly', 299000),
  plan(4, 'business-monthly', 'Business', 'Monthly', 59900),
  plan(5, 'business-yearly', 'Business', 'Yearly', 599000),
]

const free: Entitlements = { planCode: 'free', planName: 'Free', maxModes: 2, allowsPremiumTemplates: false, isPaid: false, expiresAt: null, tier: 'Free', features: ['basic_qr'] }
const pro: Entitlements = { ...free, planCode: 'pro-monthly', planName: 'Pro Monthly', isPaid: true, tier: 'Pro', allowsPremiumTemplates: true, features: ['advanced_customization'] }

describe('plans', () => {
  it('are grouped by tier, with the saving for paying yearly', () => {
    const groups = groupPlans(plans)
    expect(groups.map((g) => g.tier)).toEqual(['Free', 'Pro', 'Business'])
    expect(yearlySaving(groups[1]!)).toBe(17)
    expect(planFor(groups[1]!, 'Yearly')?.code).toBe('pro-yearly')
  })

  it('charge the offer price when there is one', () => {
    expect(charge(plans[1]!)).toBe(29900)
    expect(charge({ ...plans[1]!, promoPriceInPaise: 19900 })).toBe(19900)
  })

  it('decide which features and designs are open', () => {
    expect(tierOf(free)).toBe('Free')
    expect(tierOf({ ...free, allFeaturesUnlocked: true })).toBe('Business')
    expect(hasFeature(pro, 'advanced_customization')).toBe(true)
    expect(hasFeature(free, 'advanced_customization')).toBe(false)
    expect(meetsTier('Pro', 'Free')).toBe(true)
    expect(meetsTier('Pro', 'Business')).toBe(false)
  })
})

describe('template gallery', () => {
  const template = (id: number, key: string, name: string, tier: TemplateInfo['requiredTier'], category: TemplateInfo['category']) =>
    ({ id, key, name, description: `${name} description`, isPremium: tier !== 'Free', isLocked: false, requiredTier: tier, category, audience: 'Personal', features: ['Contact buttons'] }) as TemplateInfo
  const catalogue = [
    template(11, 'minimal-personal', 'Minimal Personal', 'Free', 'personal'),
    template(15, 'simple-portfolio', 'Simple Portfolio', 'Free', 'portfolio'),
    template(17, 'executive-elite', 'Executive Elite', 'Pro', 'professional'),
    template(22, 'restaurant-pro', 'Restaurant Pro', 'Business', 'restaurant'),
  ]
  const keys = (...args: [Parameters<typeof filterTemplates>[1], string]) => filterTemplates(catalogue, ...args).map((t) => t.key)

  it('filters by free, premium, category and search', () => {
    expect(keys('free', '')).toEqual(['minimal-personal', 'simple-portfolio'])
    expect(keys('premium', '')).toEqual(['executive-elite', 'restaurant-pro'])
    expect(keys('restaurant', '')).toEqual(['restaurant-pro'])
    expect(keys('all', ' PORTFOLIO ')).toEqual(['simple-portfolio'])
    expect(keys('all', 'zzz')).toEqual([])
  })

  it('knows the plan a design needs', () => {
    expect(templateTier({ isPremium: true })).toBe('Pro')
    expect(templateTier({ isPremium: true, requiredTier: 'Business' })).toBe('Business')
    expect(templateTier({ isPremium: false })).toBe('Free')
  })
})

describe('admin forms', () => {
  it('turn a typed plan into numbers and lists', () => {
    const form = { ...toPlanForm(), code: ' pro-monthly ', name: ' Pro ', price: '299', promoPrice: '', maxModes: '10', highlights: 'One\n\n Two ' }
    expect(validatePlanForm(form)).toEqual({})
    expect(toPlanPayload(form)).toMatchObject({ code: 'pro-monthly', name: 'Pro', price: 299, promoPrice: null, maxModes: 10, highlights: ['One', 'Two'] })
    expect(durationFor('Yearly')).toBe('365')
  })

  it('refuse a plan that can’t work', () => {
    const errors = validatePlanForm({ ...toPlanForm(), code: '', name: '', price: 'free', promoPrice: 'x', durationDays: '1.5', maxModes: '0', maxBusinesses: '', sortOrder: 'a' })
    expect(Object.keys(errors).sort()).toEqual(['code', 'durationDays', 'maxBusinesses', 'maxModes', 'name', 'price', 'promoPrice', 'sortOrder'])
  })

  it('check and clean a template', () => {
    expect(Object.keys(validateTemplateForm(toTemplateForm())).sort()).toEqual(['key', 'name'])
    expect(toTemplatePayload({ ...toTemplateForm(), key: ' neon ', name: ' Neon ', features: ' Glow \n\nVideo' })).toMatchObject({ key: 'neon', name: 'Neon', features: ['Glow', 'Video'] })
  })
})
