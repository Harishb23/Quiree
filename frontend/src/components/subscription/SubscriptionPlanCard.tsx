import { Check, Crown, Gem, Sparkles } from 'lucide-react'
import type { Plan, PlanTier } from '../../types/api'
import { formatMoney } from '../../lib/format'
import { Button } from '../ui/Button'
import { RollingText } from '../ui/RollingText'
import { TIER_TAGLINE, charge, planInterval } from './plans'
import styles from './Subscription.module.scss'

const ICON: Record<PlanTier, typeof Crown> = { Free: Sparkles, Pro: Crown, Business: Gem }

export function SubscriptionPlanCard({
  tier,
  plan,
  saving,
  featured,
  highlighted,
  cta,
}: {
  tier: PlanTier
  plan: Plan
  saving?: number
  featured?: boolean
  highlighted?: boolean
  cta?: { label: string; onClick?: () => void; to?: string; disabled?: boolean; loading?: boolean; variant?: 'primary' | 'premium' | 'secondary' }
}) {
  const Icon = ICON[tier]
  const interval = planInterval(plan)
  const price = charge(plan)
  const promo = plan.promoPriceInPaise && plan.promoPriceInPaise < plan.priceInPaise
  const perMonth = interval === 'Yearly' ? Math.round(price / 12) : null
  return (
    <article className={[styles.plan, styles[`plan${tier}`], featured && styles.planFeatured, highlighted && styles.planHighlighted].filter(Boolean).join(' ')}>
      {featured && <span className={styles.ribbon}>Most popular</span>}
      <header className={styles.planHead}>
        <span className={styles.planIcon}>
          <Icon aria-hidden />
        </span>
        <div>
          <h3>{tier}</h3>
          <p>{TIER_TAGLINE[tier]}</p>
        </div>
      </header>
      <div className={styles.price}>
        {price === 0 ? (
          <strong>₹0</strong>
        ) : (
          <>
            <strong>
              <RollingText value={formatMoney(price, plan.currency)} down={interval !== 'Yearly'} />
            </strong>
            <span>/{interval === 'Yearly' ? 'year' : 'month'}</span>
          </>
        )}
      </div>
      <div className={styles.priceNotes}>
        {promo && (
          <span className={styles.promo}>
            {plan.promoLabel ?? 'Offer'} · <s>{formatMoney(plan.priceInPaise, plan.currency)}</s>
          </span>
        )}
        {perMonth && <span>≈ {formatMoney(perMonth, plan.currency)}/month</span>}
        {saving ? <span className={styles.save}>Save {saving}%</span> : null}
        {price === 0 && <span>Free forever</span>}
      </div>
      <p className={styles.planDesc}>{plan.description}</p>
      <ul className={styles.highlights}>
        {(plan.highlights?.length ? plan.highlights : [`Up to ${plan.maxModes} profile modes`]).map((h) => (
          <li key={h}>
            <Check aria-hidden /> {h}
          </li>
        ))}
      </ul>
      {cta &&
        (cta.to ? (
          <Button fullWidth variant={cta.variant ?? 'primary'} to={cta.to}>
            {cta.label}
          </Button>
        ) : (
          <Button fullWidth variant={cta.variant ?? 'primary'} onClick={cta.onClick} disabled={cta.disabled} loading={cta.loading}>
            {cta.label}
          </Button>
        ))}
    </article>
  )
}
