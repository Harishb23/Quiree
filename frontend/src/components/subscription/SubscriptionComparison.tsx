import { Check, Minus } from 'lucide-react'
import { FEATURE_LABELS } from '../../lib/entitlements'
import type { Plan } from '../../types/api'
import type { TierGroup } from './plans'
import styles from './Subscription.module.scss'

/** Feature matrix generated from the plans' configured entitlements and limits. */
export function SubscriptionComparison({ groups }: { groups: TierGroup[] }) {
  const reps = groups.map((g) => ({ tier: g.tier, plan: (g.free ?? g.monthly ?? g.yearly) as Plan }))
  const keys = Object.keys(FEATURE_LABELS).filter((k) => reps.some((r) => r.plan.features?.includes(k)))
  return (
    <div className={styles.compareWrap}>
      <table className={styles.compare}>
        <thead>
          <tr>
            <th scope="col">Compare plans</th>
            {reps.map((r) => (
              <th key={r.tier} scope="col">
                {r.tier}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Profile modes</th>
            {reps.map((r) => (
              <td key={r.tier}>{r.plan.maxModes}</td>
            ))}
          </tr>
          <tr>
            <th scope="row">Business profiles</th>
            {reps.map((r) => (
              <td key={r.tier}>{r.plan.maxBusinesses ?? 1}</td>
            ))}
          </tr>
          <tr>
            <th scope="row">Templates</th>
            {reps.map((r) => (
              <td key={r.tier}>{r.tier === 'Free' ? 'Free collection' : r.tier === 'Pro' ? 'Free + premium personal' : 'All, incl. business'}</td>
            ))}
          </tr>
          {keys.map((k) => (
            <tr key={k}>
              <th scope="row">{FEATURE_LABELS[k]}</th>
              {reps.map((r) => (
                <td key={r.tier}>{r.plan.features?.includes(k) ? <Check className={styles.yes} aria-label="Included" /> : <Minus className={styles.no} aria-label="Not included" />}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
