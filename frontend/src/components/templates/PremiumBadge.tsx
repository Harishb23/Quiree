import { Crown, Gem, Lock } from 'lucide-react'
import type { PlanTier } from '../../types/api'
import styles from './Templates.module.scss'

/** Free / Pro / Business badge. `locked` adds a lock for users whose plan doesn't include the template. */
export function PremiumBadge({ tier, locked = false, size = 'md' }: { tier: PlanTier; locked?: boolean; size?: 'sm' | 'md' }) {
  if (tier === 'Free')
    return <span className={[styles.badge, styles.badgeFree, size === 'sm' && styles.badgeSm].filter(Boolean).join(' ')}>Free</span>
  return (
    <span
      className={[styles.badge, tier === 'Business' ? styles.badgeBusiness : styles.badgePro, size === 'sm' && styles.badgeSm].filter(Boolean).join(' ')}
      title={locked ? `Requires the ${tier} plan` : undefined}
    >
      {locked ? <Lock aria-hidden /> : tier === 'Business' ? <Gem aria-hidden /> : <Crown aria-hidden />}
      {tier === 'Business' ? 'Business' : 'Premium'}
    </span>
  )
}
