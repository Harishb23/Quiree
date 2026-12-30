import type { Entitlements, PlanTier, TemplateInfo } from '../types/api'

/**
 * The ONE place the frontend interprets entitlements. It only decides what to show — every rule is enforced
 * again by the backend (applying templates, saving customisation, creating businesses, …).
 */
export const FEATURES = {
  basicCustomization: 'basic_customization',
  advancedCustomization: 'advanced_customization',
  videoProfile: 'video_profile',
  premiumQr: 'premium_qr',
  profileAnalytics: 'profile_analytics',
  premiumThemes: 'premium_themes',
  businessTemplates: 'business_templates',
  businessShowcase: 'business_showcase',
  businessAnalytics: 'business_analytics',
  multipleBusinesses: 'multiple_businesses',
  teamProfiles: 'team_profiles',
} as const

export type FeatureKey = (typeof FEATURES)[keyof typeof FEATURES]

export const FEATURE_LABELS: Record<string, string> = {
  basic_customization: 'Basic profile customization',
  basic_qr: 'Basic QR code',
  vcard: 'Contact download (vCard)',
  advanced_customization: 'Custom colours, fonts & buttons',
  video_profile: 'Video profile',
  premium_qr: 'Premium QR design',
  profile_analytics: 'Profile analytics',
  premium_themes: 'Premium themes',
  business_templates: 'Business templates',
  business_showcase: 'Products & services showcase',
  business_analytics: 'Business analytics',
  multiple_businesses: 'Multiple business profiles',
  team_profiles: 'Team capabilities',
}

const TIER_RANK: Record<PlanTier, number> = { Free: 0, Pro: 1, Business: 2 }

export function tierOf(e: Entitlements | null | undefined): PlanTier {
  if (!e) return 'Free'
  if (e.allFeaturesUnlocked) return 'Business'
  return e.tier ?? (e.allowsPremiumTemplates ? 'Pro' : 'Free')
}

export function hasFeature(e: Entitlements | null | undefined, feature: FeatureKey | string): boolean {
  if (!e) return false
  return !!e.allFeaturesUnlocked || (e.features ?? []).includes(feature)
}

export function templateTier(t: Pick<TemplateInfo, 'requiredTier' | 'isPremium'>): PlanTier {
  return t.requiredTier ?? (t.isPremium ? 'Pro' : 'Free')
}

/** Business accounts choose from the business designs, personal accounts from the personal ones that aren't made for a company. */
export function suitsAccount(t: Pick<TemplateInfo, 'audience' | 'category'>, isBusiness: boolean): boolean {
  return isBusiness ? t.audience === 'Business' : t.audience !== 'Business' && t.category !== 'business'
}

export function meetsTier(have: PlanTier, need: PlanTier): boolean {
  return TIER_RANK[have] >= TIER_RANK[need]
}

export const tierLabel = (tier: PlanTier) => (tier === 'Free' ? 'Free' : tier === 'Pro' ? 'Pro' : 'Business')
