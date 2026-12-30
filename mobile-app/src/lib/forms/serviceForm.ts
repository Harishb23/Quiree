import { paiseToRupees, rupeesToPaise } from '@/lib/business'
import { formatMoney } from '@/lib/format'
import type { BusinessServiceItem, ServiceUpsertRequest } from '@/types/business'

/** Editable service; price and duration are kept as typed. */
export interface ServiceForm {
  name: string
  description: string
  price: string
  priceNote: string
  duration: string
  isAvailable: boolean
  isFeatured: boolean
}

export const toServiceForm = (s?: BusinessServiceItem | null): ServiceForm => ({
  name: s?.name ?? '',
  description: s?.description ?? '',
  price: paiseToRupees(s?.priceInPaise),
  priceNote: s?.priceNote ?? '',
  duration: s?.durationMinutes ? String(s.durationMinutes) : '',
  isAvailable: s?.isAvailable ?? true,
  isFeatured: s?.isFeatured ?? false,
})

export function validateServiceForm(f: ServiceForm): Record<string, string> {
  const errors: Record<string, string> = {}
  const duration = f.duration.trim()
  if (!f.name.trim()) errors.name = 'Service name is required.'
  if (Number.isNaN(rupeesToPaise(f.price))) errors.priceInPaise = 'Enter a valid price, e.g. 499.'
  if (duration && !/^\d+$/.test(duration)) errors.durationMinutes = 'Enter the duration in whole minutes.'
  else if (duration && (Number(duration) < 1 || Number(duration) > 10080)) errors.durationMinutes = 'Duration must be between 1 minute and 7 days.'
  return errors
}

export const toServicePayload = (f: ServiceForm): ServiceUpsertRequest => ({
  name: f.name.trim(),
  description: f.description.trim() || null,
  priceInPaise: rupeesToPaise(f.price),
  priceNote: f.priceNote.trim() || null,
  durationMinutes: f.duration.trim() ? Number(f.duration.trim()) : null,
  isAvailable: f.isAvailable,
  isFeatured: f.isFeatured,
})

/** "₹499 · per hour", or just the note when there is no price. */
export function servicePriceLabel(s: Pick<BusinessServiceItem, 'priceInPaise' | 'priceNote' | 'currency'>): string {
  if (s.priceInPaise == null) return s.priceNote || 'Price on request'
  const amount = formatMoney(s.priceInPaise, s.currency)
  return s.priceNote ? `${amount} · ${s.priceNote}` : amount
}
