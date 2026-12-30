import { paiseToRupees, rupeesToPaise } from '@/lib/business'
import { formatDate } from '@/lib/format'
import type { Offer, OfferUpsertRequest } from '@/types/business'

export type DiscountKind = 'none' | 'percent' | 'amount'

export interface OfferForm {
  title: string
  description: string
  kind: DiscountKind
  percent: string
  amount: string
  startDate: string
  endDate: string
  isActive: boolean
  isFeatured: boolean
}

export const toOfferForm = (o?: Offer | null): OfferForm => ({
  title: o?.title ?? '',
  description: o?.description ?? '',
  kind: o?.discountPercent ? 'percent' : o?.discountAmountInPaise ? 'amount' : 'none',
  percent: o?.discountPercent ? String(o.discountPercent) : '',
  amount: paiseToRupees(o?.discountAmountInPaise),
  startDate: o?.startDate ?? '',
  endDate: o?.endDate ?? '',
  isActive: o?.isActive ?? true,
  isFeatured: o?.isFeatured ?? false,
})

export function validateOfferForm(f: OfferForm): Record<string, string> {
  const errors: Record<string, string> = {}
  const percent = f.percent.trim()
  if (!f.title.trim()) errors.title = 'Offer title is required.'
  if (f.kind === 'percent' && !(/^\d+$/.test(percent) && Number(percent) >= 1 && Number(percent) <= 100)) errors.discountPercent = 'Enter a percentage between 1 and 100.'
  if (f.kind === 'amount') {
    const amount = rupeesToPaise(f.amount)
    if (amount == null || Number.isNaN(amount) || amount < 100) errors.discountAmountInPaise = 'Enter a discount amount of at least ₹1.'
  }
  if (f.startDate && f.endDate && f.endDate < f.startDate) errors.endDate = 'End date can’t be before the start date.'
  return errors
}

export const toOfferPayload = (f: OfferForm): OfferUpsertRequest => ({
  title: f.title.trim(),
  description: f.description.trim() || null,
  discountPercent: f.kind === 'percent' ? Number(f.percent.trim()) : null,
  discountAmountInPaise: f.kind === 'amount' ? rupeesToPaise(f.amount) : null,
  startDate: f.startDate || null,
  endDate: f.endDate || null,
  isActive: f.isActive,
  isFeatured: f.isFeatured,
})

/** "1 Nov 2026 – 12 Nov 2026", "Until 12 Nov 2026"… */
export function offerDates(o: Pick<Offer, 'startDate' | 'endDate'>): string {
  if (o.startDate && o.endDate) return `${formatDate(o.startDate)} – ${formatDate(o.endDate)}`
  if (o.endDate) return `Until ${formatDate(o.endDate)}`
  if (o.startDate) return `From ${formatDate(o.startDate)}`
  return 'No end date'
}
