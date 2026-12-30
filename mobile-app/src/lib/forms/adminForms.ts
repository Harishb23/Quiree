import type { AdminPlan, AdminPlanRequest, AdminTemplate, AdminTemplateRequest } from '@/types/admin'
import type { BillingInterval } from '@/types/api'

/** Plan form: numbers are kept as typed. */
export type PlanForm = Omit<AdminPlanRequest, 'price' | 'promoPrice' | 'durationDays' | 'maxModes' | 'maxBusinesses' | 'sortOrder' | 'highlights'> & {
  price: string
  promoPrice: string
  durationDays: string
  maxModes: string
  maxBusinesses: string
  sortOrder: string
  /** One per line. */
  highlights: string
}

export const toPlanForm = (p?: AdminPlan | null): PlanForm => ({
  code: p?.code ?? '',
  name: p?.name ?? '',
  description: p?.description ?? '',
  price: String(p?.price ?? 0),
  promoPrice: p?.promoPrice == null ? '' : String(p.promoPrice),
  promoLabel: p?.promoLabel ?? null,
  currency: p?.currency ?? 'INR',
  billingInterval: p?.billingInterval ?? 'Monthly',
  durationDays: String(p?.durationDays ?? 30),
  tier: p?.tier ?? 'Pro',
  maxModes: String(p?.maxModes ?? 10),
  maxBusinesses: String(p?.maxBusinesses ?? 1),
  features: p?.features ?? [],
  highlights: (p?.highlights ?? []).join('\n'),
  isActive: p?.isActive ?? true,
  isFeatured: p?.isFeatured ?? false,
  sortOrder: String(p?.sortOrder ?? 10),
})

export const durationFor = (interval: BillingInterval): string => (interval === 'Yearly' ? '365' : interval === 'Monthly' ? '30' : '0')

const isMoney = (v: string) => /^\d+(\.\d{1,2})?$/.test(v.trim())
const isWhole = (v: string) => /^\d+$/.test(v.trim())

export function validatePlanForm(f: PlanForm): Record<string, string> {
  const errors: Record<string, string> = {}
  if (!f.code.trim()) errors.code = 'Enter a code, e.g. pro-monthly.'
  if (!f.name.trim()) errors.name = 'Enter a name.'
  if (!isMoney(f.price)) errors.price = 'Enter a price, e.g. 199.'
  if (f.promoPrice.trim() && !isMoney(f.promoPrice)) errors.promoPrice = 'Enter a price, e.g. 149.'
  if (!isWhole(f.durationDays)) errors.durationDays = 'Enter whole days.'
  if (!isWhole(f.maxModes) || Number(f.maxModes) < 1) errors.maxModes = 'At least 1.'
  if (!isWhole(f.maxBusinesses) || Number(f.maxBusinesses) < 1) errors.maxBusinesses = 'At least 1.'
  if (!/^-?\d+$/.test(f.sortOrder.trim())) errors.sortOrder = 'Enter a whole number.'
  return errors
}

const lines = (text: string) =>
  text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)

export const toPlanPayload = (f: PlanForm): AdminPlanRequest => ({
  ...f,
  code: f.code.trim(),
  name: f.name.trim(),
  price: Number(f.price),
  promoPrice: f.promoPrice.trim() ? Number(f.promoPrice) : null,
  promoLabel: f.promoLabel?.trim() || null,
  durationDays: Number(f.durationDays),
  maxModes: Number(f.maxModes),
  maxBusinesses: Number(f.maxBusinesses),
  sortOrder: Number(f.sortOrder),
  highlights: lines(f.highlights),
})

export type TemplateForm = Omit<AdminTemplateRequest, 'features'> & { features: string }

export const toTemplateForm = (t?: AdminTemplate | null): TemplateForm => ({
  key: t?.key ?? '',
  name: t?.name ?? '',
  description: t?.description ?? '',
  category: t?.category ?? 'personal',
  audience: t?.audience ?? 'Personal',
  requiredTier: t?.requiredTier ?? 'Free',
  features: (t?.features ?? []).join('\n'),
  previewImageUrl: t?.previewImageUrl ?? null,
  isActive: t?.isActive ?? true,
  sortOrder: t?.sortOrder ?? 100,
})

export function validateTemplateForm(f: TemplateForm): Record<string, string> {
  const errors: Record<string, string> = {}
  if (!f.key.trim()) errors.key = 'Enter the key of the design.'
  if (!f.name.trim()) errors.name = 'Enter a name.'
  return errors
}

export const toTemplatePayload = (f: TemplateForm): AdminTemplateRequest => ({ ...f, key: f.key.trim(), name: f.name.trim(), features: lines(f.features) })
