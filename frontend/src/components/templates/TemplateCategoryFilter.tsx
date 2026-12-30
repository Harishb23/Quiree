import type { TemplateCategory } from '../../types/api'
import styles from './Templates.module.scss'

export type MarketplaceFilter = 'all' | 'free' | 'premium' | TemplateCategory

export const MARKETPLACE_FILTERS: { value: MarketplaceFilter; label: string }[] = [
  { value: 'all', label: 'All Templates' },
  { value: 'free', label: 'Free' },
  { value: 'premium', label: 'Premium' },
  { value: 'personal', label: 'Personal' },
  { value: 'professional', label: 'Professional' },
  { value: 'business', label: 'Business' },
  { value: 'portfolio', label: 'Portfolio' },
  { value: 'restaurant', label: 'Restaurant' },
  { value: 'creator', label: 'Creator' },
  { value: 'corporate', label: 'Corporate' },
]

const isPlanFilter = (value: MarketplaceFilter) => ['all', 'free', 'premium'].includes(value)

export function TemplateCategoryFilter({
  value,
  onChange,
  counts,
}: {
  value: MarketplaceFilter
  onChange: (value: MarketplaceFilter) => void
  /** Only filters that find something are offered. */
  counts?: Partial<Record<MarketplaceFilter, number>>
}) {
  return (
    <div className={styles.chips} role="tablist" aria-label="Template categories">
      {MARKETPLACE_FILTERS.filter((f) => !!counts?.[f.value] || (isPlanFilter(f.value) && !counts?.all)).map((f) => (
        <button
          key={f.value}
          type="button"
          role="tab"
          aria-selected={value === f.value}
          className={[styles.chip, value === f.value && styles.chipActive].filter(Boolean).join(' ')}
          onClick={() => onChange(f.value)}
        >
          {f.label}
          {isPlanFilter(f.value) && counts?.[f.value] != null && <span className={styles.chipCount}>{counts[f.value]}</span>}
        </button>
      ))}
    </div>
  )
}
