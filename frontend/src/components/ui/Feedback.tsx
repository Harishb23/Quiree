import type { ReactNode } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'
import { Button } from './Button'
import { Illustration } from './Illustration'
import { useTakesOver } from '../../hooks/useTakesOver'
import { prefersReducedMotion } from '../../lib/motion'
import styles from './Feedback.module.scss'

export function Spinner({ size = 28, label = 'Loading' }: { size?: number; label?: string }) {
  return (
    <span className={styles.spinner} style={{ width: size, height: size }} role="status" aria-label={label} />
  )
}

/** The Q of the logo with a turning ring (`.q-loader` in global.scss). */
export function PageLoader({ label = 'Loading…' }: { label?: string }) {
  const takesOver = useTakesOver()
  return (
    <div className="q-loader" data-now={takesOver || undefined} role="status">
      <span aria-hidden />
      <p>{label}</p>
    </div>
  )
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  first,
}: {
  icon?: ReactNode
  title: string
  description?: ReactNode
  action?: ReactNode
  /** Nothing has been created here yet: the icon gets a card drawn around it. */
  first?: boolean
}) {
  const chip = icon && <div className={styles.stateIcon}>{icon}</div>
  return (
    <div className={styles.state}>
      {first && !prefersReducedMotion() ? (
        <div className={styles.stateArt} aria-hidden>
          <Illustration name="firstCard" />
          {chip}
        </div>
      ) : (
        chip
      )}
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action && <div className={styles.stateAction}>{action}</div>}
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className={[styles.state, styles.error].join(' ')} role="alert">
      <div className={styles.stateIcon}>
        <AlertTriangle />
      </div>
      <h3>We couldn’t load this</h3>
      <p>{message}</p>
      {onRetry && (
        <div className={styles.stateAction}>
          <Button variant="secondary" size="sm" icon={<RefreshCw />} onClick={onRetry}>
            Try again
          </Button>
        </div>
      )}
    </div>
  )
}

export function Alert({ tone = 'error', children }: { tone?: 'error' | 'success' | 'info'; children: ReactNode }) {
  return (
    <div className={[styles.alert, styles[tone]].join(' ')} role={tone === 'error' ? 'alert' : 'status'}>
      {children}
    </div>
  )
}

export function Badge({
  tone = 'violet',
  children,
}: {
  tone?: 'violet' | 'gold' | 'green' | 'amber' | 'gray' | 'red'
  children: ReactNode
}) {
  return <span className={[styles.badge, styles[`badge_${tone}`]].join(' ')}>{children}</span>
}

/** Lavender shimmer placeholder for loading content. */
export function Skeleton({ width = '100%', height = 16, radius }: { width?: number | string; height?: number | string; radius?: number }) {
  return <span className={styles.skeleton} style={{ width, height, borderRadius: radius }} aria-hidden />
}
