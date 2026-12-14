import type { BillingInterval, Plan, PlanTier } from '../../types/api'

export interface TierGroup {
  tier: PlanTier
  free?: Plan
  monthly?: Plan
  yearly?: Plan
  featured: boolean
}

const TIERS: PlanTier[] = ['Free', 'Pro', 'Business']

export const planTier = (p: Plan): PlanTier => p.tier ?? (p.priceInPaise === 0 ? 'Free' : p.allowsPremiumTemplates ? 'Pro' : 'Free')
export const planInterval = (p: Plan): BillingInterval =>
  p.billingInterval && p.billingInterval !== 'None' ? p.billingInterval : p.priceInPaise === 0 ? 'None' : p.durationDays >= 360 ? 'Yearly' : 'Monthly'
export const charge = (p: Plan) => p.chargeInPaise || p.promoPriceInPaise || p.priceInPaise

/** Groups the configured plans (from the API — never hard-coded) into Free / Pro / Business columns. */
export function groupPlans(plans: Plan[]): TierGroup[] {
  return TIERS.map((tier) => {
    const list = plans.filter((p) => planTier(p) === tier)
    return {
      tier,
      free: list.find((p) => planInterval(p) === 'None'),
      monthly: list.find((p) => planInterval(p) === 'Monthly'),
      yearly: list.find((p) => planInterval(p) === 'Yearly'),
      featured: list.some((p) => p.isFeatured),
    }
  }).filter((g) => g.free || g.monthly || g.yearly)
}

export function planFor(group: TierGroup, interval: 'Monthly' | 'Yearly'): Plan | undefined {
  return group.free ?? (interval === 'Yearly' ? (group.yearly ?? group.monthly) : (group.monthly ?? group.yearly))
}

/** Yearly saving vs 12× monthly, in whole percent (0 when not applicable). */
export function yearlySaving(group: TierGroup): number {
  if (!group.monthly || !group.yearly) return 0
  const twelve = charge(group.monthly) * 12
  return twelve > 0 ? Math.max(0, Math.round((1 - charge(group.yearly) / twelve) * 100)) : 0
}

export const TIER_TAGLINE: Record<PlanTier, string> = {
  Free: 'For getting started',
  Pro: 'For professionals & creators',
  Business: 'For companies & restaurants',
}
