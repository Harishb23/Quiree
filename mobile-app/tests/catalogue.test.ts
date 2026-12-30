import { describe, expect, it } from 'vitest'
import { offerDates, toOfferForm, toOfferPayload, validateOfferForm } from '@/lib/forms/offerForm'
import { productToPayload, toProductForm, toProductPayload, toggleOption, validateProductForm } from '@/lib/forms/productForm'
import { servicePriceLabel, toServiceForm, toServicePayload, validateServiceForm } from '@/lib/forms/serviceForm'
import type { CategoryAttribute, Offer, Product } from '@/types/business'

const attrs: CategoryAttribute[] = [
  { id: 1, key: 'brand', label: 'Brand', inputType: 'Text', options: [], isRequired: true },
  { id: 2, key: 'weight', label: 'Weight', inputType: 'Number', options: [], isRequired: false },
  { id: 3, key: 'gender', label: 'Gender', inputType: 'Select', options: ['Men', 'Women'], isRequired: false },
  { id: 4, key: 'shoe_size', label: 'Shoe Size', inputType: 'MultiSelect', options: ['UK 7', 'UK 8', 'UK 9'], isRequired: false },
]

const product: Product = {
  id: 'p1',
  name: 'Air Runner',
  sku: 'AR-1',
  productCategoryId: null,
  productCategoryName: null,
  description: null,
  priceInPaise: 499900,
  discountPriceInPaise: 399900,
  currency: 'INR',
  stock: 'InStock',
  isAvailable: true,
  isFeatured: true,
  attributes: {},
  images: [],
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
}

describe('products', () => {
  it('checks the category’s own fields like the server', () => {
    const form = { ...toProductForm(), name: 'Runner', attributes: { weight: 'heavy', gender: 'Martian' } }
    const errors = validateProductForm(form, attrs)
    expect(errors['attr.brand']).toMatch(/required/)
    expect(errors['attr.weight']).toMatch(/number/)
    expect(errors['attr.gender']).toMatch(/options/)
    expect(validateProductForm({ ...form, attributes: { brand: 'Nike', weight: '1.5', gender: 'men' } }, attrs)).toEqual({})
  })

  it('keeps chosen options in their own order', () => {
    expect(toggleOption('UK 9', 'UK 7', ['UK 7', 'UK 8', 'UK 9'])).toBe('UK 7,UK 9')
    expect(toggleOption('UK 7,UK 9', 'uk 7', ['UK 7', 'UK 8', 'UK 9'])).toBe('UK 9')
  })

  it('needs a name, a real price and a discount below it', () => {
    expect(validateProductForm(toProductForm(), []).name).toBeDefined()
    const base = { ...toProductForm(), name: 'Runner' }
    expect(validateProductForm({ ...base, price: 'abc' }, []).priceInPaise).toBeDefined()
    expect(validateProductForm({ ...base, discountPrice: '100' }, []).discountPriceInPaise).toMatch(/regular price/)
    expect(validateProductForm({ ...base, price: '1000', discountPrice: '1200' }, []).discountPriceInPaise).toMatch(/lower/)
    expect(validateProductForm({ ...base, price: '1,299.50', discountPrice: '999' }, [])).toEqual({})
  })

  it('sends paise and leaves out fields the category doesn’t have', () => {
    const payload = toProductPayload({ ...toProductForm(), name: ' Runner ', price: '1,299.50', attributes: { brand: 'Nike', stale: 'x' } }, attrs)
    expect(payload).toMatchObject({ name: 'Runner', priceInPaise: 129950, discountPriceInPaise: null, attributes: { brand: 'Nike' } })
  })

  it('changes one switch without losing the rest of the product', () => {
    expect(productToPayload(product, { isFeatured: false })).toMatchObject({ isFeatured: false, name: 'Air Runner', sku: 'AR-1', priceInPaise: 499900, discountPriceInPaise: 399900 })
  })
})

describe('services', () => {
  it('needs a name, a real price and a duration in minutes', () => {
    const form = { ...toServiceForm(), price: 'free', duration: '1.5' }
    expect(Object.keys(validateServiceForm(form)).sort()).toEqual(['durationMinutes', 'name', 'priceInPaise'])
    expect(validateServiceForm({ ...form, name: 'Workshop', price: '1,800', duration: '180' })).toEqual({})
    expect(validateServiceForm({ ...form, name: 'Workshop', price: '', duration: '20000' }).durationMinutes).toMatch(/7 days/)
  })

  it('turns empty fields into nothing', () => {
    expect(toServicePayload({ ...toServiceForm(), name: ' Workshop ' })).toMatchObject({ name: 'Workshop', description: null, priceInPaise: null, priceNote: null, durationMinutes: null })
  })

  it('describes the price', () => {
    expect(servicePriceLabel({ priceInPaise: 180000, priceNote: 'per person', currency: 'INR' })).toBe('₹1,800 · per person')
    expect(servicePriceLabel({ priceInPaise: null, priceNote: null, currency: 'INR' })).toBe('Price on request')
  })
})

describe('offers', () => {
  const offer = { title: 'Diwali sale', description: null, discountPercent: 20, discountAmountInPaise: null, startDate: '2026-11-01', endDate: '2026-11-12', isActive: true, isFeatured: false } as Offer

  it('checks the discount and the dates', () => {
    const form = toOfferForm(offer)
    expect(validateOfferForm(form)).toEqual({})
    expect(validateOfferForm({ ...form, title: ' ' }).title).toBeDefined()
    expect(validateOfferForm({ ...form, percent: '120' }).discountPercent).toMatch(/between 1 and 100/)
    expect(validateOfferForm({ ...form, kind: 'amount', amount: '0.50' }).discountAmountInPaise).toMatch(/at least/)
    expect(validateOfferForm({ ...form, endDate: '2026-10-31' }).endDate).toBeDefined()
  })

  it('sends only the chosen kind of discount', () => {
    const form = toOfferForm(offer)
    expect(toOfferPayload(form)).toMatchObject({ discountPercent: 20, discountAmountInPaise: null })
    expect(toOfferPayload({ ...form, kind: 'amount', amount: '150' })).toMatchObject({ discountPercent: null, discountAmountInPaise: 15000 })
    expect(toOfferPayload({ ...form, kind: 'none', endDate: '' })).toMatchObject({ discountPercent: null, discountAmountInPaise: null, endDate: null })
  })

  it('describes when it runs', () => {
    expect(offerDates(offer)).toBe('1 Nov 2026 – 12 Nov 2026')
    expect(offerDates({ startDate: null, endDate: '2026-11-12' })).toBe('Until 12 Nov 2026')
    expect(offerDates({ startDate: '2026-11-01', endDate: null })).toBe('From 1 Nov 2026')
    expect(offerDates({ startDate: null, endDate: null })).toBe('No end date')
  })
})
