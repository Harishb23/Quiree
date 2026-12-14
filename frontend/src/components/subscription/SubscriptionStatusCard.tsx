import type { ReactNode } from 'react'
import { AlertTriangle, CalendarClock, Crown, PauseCircle, ShieldCheck } from 'lucide-react'
import type { DisplayStatus, SubscriptionStatusInfo } from '../../types/api'
import { formatDate } from '../../lib/format'
import { tierOf } from '../../lib/entitlements'
import { Badge } from '../ui/Feedback'
import styles from './Subscription.module.scss'

const TONE: Record<DisplayStatus, 'green' | 'amber' | 'red' | 'gray' | 'violet'> = {
  Free: 'gray',
  Pending: 'amber',
  Active: 'green',
  Expired: 'amber',
  Cancelled: 'violet',
  PaymentFailed: 'red',
  Suspended: 'red',
}
const LABEL: Record<DisplayStatus, string> = {
  Free: 'Free',
  Pending: 'Payment pending',
  Active: 'Active',
  Expired: 'Expired',
  Cancelled: 'Cancelled',
  PaymentFailed: 'Payment failed',
  Suspended: 'Suspended',
}

export function SubscriptionStatusCard({ status, action }: { status: SubscriptionStatusInfo; action?: ReactNode }) {
  const e = status.entitlements
  const display: DisplayStatus = status.displayStatus ?? (e.isPaid ? 'Active' : 'Free')
  const tier = tierOf(e)
  return (
    <section className={[styles.status, styles[`status${tier}`]].join(' ')}>
      <span className={styles.statusIcon} aria-hidden>
        {display === 'Suspended' ? <PauseCircle /> : display === 'PaymentFailed' ? <AlertTriangle /> : <Crown />}
      </span>
      <div className={styles.statusMain}>
        <span className={styles.statusLabel}>Current plan</span>
        <h2>
          {e.planName} <Badge tone={TONE[display]}>{LABEL[display]}</Badge>
        </h2>
        <p>
          {e.maxModes} profile modes · {e.maxBusinesses ?? 1} business profile{(e.maxBusinesses ?? 1) > 1 ? 's' : ''} ·{' '}
          {tier === 'Free' ? 'Free templates' : tier === 'Pro' ? 'Premium personal templates' : 'All templates incl. business'}
        </p>
        {e.inGracePeriod && status.graceEndsAt && (
          <p className={styles.warn}>
            <AlertTriangle aria-hidden /> Your plan has ended. Premium features stay on until {formatDate(status.graceEndsAt)} — renew to keep them.
          </p>
        )}
        {display === 'Cancelled' && status.expiresAt && (
          <p className={styles.note}>Cancelled — you keep {e.planName} until {formatDate(status.expiresAt)}. It won’t renew.</p>
        )}
        {display === 'PaymentFailed' && <p className={styles.warn}>Your last payment didn’t go through. No money was taken for a failed payment; you can try again below.</p>}
        {display === 'Suspended' && <p className={styles.warn}>This subscription has been suspended by our team. Please contact support.</p>}
        {status.upcomingPlanName && status.upcomingStartsAt && (
          <p className={styles.note}>
            Next: {status.upcomingPlanName} from {formatDate(status.upcomingStartsAt)}
          </p>
        )}
      </div>
      <div className={styles.statusSide}>
        {status.renewalDate && (
          <div>
            <CalendarClock aria-hidden />
            <span>
              {display === 'Cancelled' ? 'Access until' : 'Renew by'}
              <strong>{formatDate(status.renewalDate)}</strong>
            </span>
          </div>
        )}
        {status.daysRemaining != null && (
          <div>
            <ShieldCheck aria-hidden />
            <span>
              Days left<strong>{status.daysRemaining}</strong>
            </span>
          </div>
        )}
        {action}
      </div>
    </section>
  )
}
