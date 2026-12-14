import { Crown, Sparkles } from 'lucide-react'
import type { PlanTier } from '../../types/api'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Surface'
import styles from './Templates.module.scss'

/** Shown whenever a user reaches for something their plan doesn't include — never an error page. */
export function UpgradeModal({
  open,
  onClose,
  tier = 'Pro',
  templateName,
}: {
  open: boolean
  onClose: () => void
  tier?: PlanTier
  templateName?: string
}) {
  return (
    <Modal
      open={open}
      title="Upgrade"
      size="sm"
      onClose={onClose}
      footer={
        <div className={styles.upgradeActions}>
          <Button variant="ghost" onClick={onClose}>
            Maybe Later
          </Button>
          <Button variant="premium" to={`/dashboard/subscription?plan=${tier === 'Business' ? 'business' : 'pro'}`} icon={<Crown />}>
            View Subscription Plans
          </Button>
        </div>
      }
    >
      <div className={styles.upgrade}>
        <span className={styles.upgradeIcon} aria-hidden>
          <Sparkles />
        </span>
        <h3>Unlock Your Premium Digital Identity</h3>
        <p>Upgrade your plan to access exclusive templates and advanced features.</p>
        {templateName && (
          <p className={styles.upgradeNote}>
            <strong>{templateName}</strong> is included in the {tier === 'Business' ? 'Business' : 'Pro'} plan
            {tier === 'Pro' ? ' and above' : ''}.
          </p>
        )}
      </div>
    </Modal>
  )
}
