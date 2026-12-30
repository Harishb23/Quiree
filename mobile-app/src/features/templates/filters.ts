import { templateTier } from '@/lib/entitlements'
import type { TemplateCategory, TemplateInfo } from '@/types/api'

export type MarketplaceFilter = 'all' | 'free' | 'premium' | TemplateCategory

export const CATEGORY_LABELS: Record<TemplateCategory, string> = {
  personal: 'Personal',
  professional: 'Professional',
  business: 'Business',
  portfolio: 'Portfolio',
  restaurant: 'Restaurant',
  creator: 'Creator',
  corporate: 'Corporate',
}

export const MARKETPLACE_FILTERS: { value: MarketplaceFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'free', label: 'Free' },
  { value: 'premium', label: 'Premium' },
  ...(Object.entries(CATEGORY_LABELS) as [TemplateCategory, string][]).map(([value, label]) => ({ value, label })),
]

export function filterTemplates(list: TemplateInfo[], filter: MarketplaceFilter, query: string): TemplateInfo[] {
  const q = query.trim().toLowerCase()
  return list.filter((t) => {
    const tier = templateTier(t)
    if (filter === 'free' && tier !== 'Free') return false
    if (filter === 'premium' && tier === 'Free') return false
    if (!['all', 'free', 'premium'].includes(filter) && t.category !== filter) return false
    if (!q) return true
    return [t.name, t.description, t.category ?? '', ...(t.features ?? [])].some((s) => s.toLowerCase().includes(q))
  })
}
