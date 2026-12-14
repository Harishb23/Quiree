import { useMemo, useState, type ReactNode } from 'react'
import {
  BrainCircuit,
  Contact,
  Layers,
  Lock,
  Palette,
  QrCode,
  ShieldCheck,
  Smartphone,
} from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Badge, ErrorState, Spinner } from '../../components/ui/Feedback'
import { subscriptionApi } from '../../api/endpoints'
import { useAsync } from '../../hooks/useAsync'
import { useAuth } from '../../context/AuthContext'
import { homeFor } from '../../lib/accounts'
import { initials } from '../../lib/format'
import { founder, type FeatureItem } from '../../content/siteContent'
import styles from './Marketing.module.scss'
import planStyles from '../../components/subscription/Subscription.module.scss'
import { BillingToggle } from '../../components/subscription/BillingToggle'
import { SubscriptionComparison } from '../../components/subscription/SubscriptionComparison'
import { SubscriptionPlanCard } from '../../components/subscription/SubscriptionPlanCard'
import { groupPlans, planFor, yearlySaving } from '../../components/subscription/plans'

const featureIcons: Record<FeatureItem['icon'], ReactNode> = {
  layers: <Layers />,
  qr: <QrCode />,
  contact: <Contact />,
  smartphone: <Smartphone />,
  palette: <Palette />,
  memory: <BrainCircuit />,
  shield: <ShieldCheck />,
  lock: <Lock />,
}

export function FeatureIcon({ icon }: { icon: FeatureItem['icon'] }) {
  return <span className={styles.featureIcon}>{featureIcons[icon]}</span>
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  id,
}: {
  eyebrow?: string
  title: ReactNode
  subtitle?: ReactNode
  align?: 'center' | 'left'
  id?: string
}) {
  return (
    <div className={[styles.sectionHeading, align === 'left' && styles.left].filter(Boolean).join(' ')}>
      {eyebrow && <span className={styles.eyebrow}>{eyebrow}</span>}
      <h2 id={id}>{title}</h2>
      {subtitle && <p>{subtitle}</p>}
    </div>
  )
}

/** Plan cards loaded from the API (shared by the home page preview and the pricing page). Prices are never hard-coded. */
export function PlanGrid({ comparison = false }: { comparison?: boolean }) {
  const { data: plans, loading, error, reload } = useAsync(() => subscriptionApi.plans(), [])
  const [interval, setBilling] = useState<'Monthly' | 'Yearly'>('Monthly')
  const groups = useMemo(() => groupPlans(plans ?? []), [plans])

  if (loading)
    return (
      <div className={styles.centered}>
        <Spinner label="Loading plans" />
      </div>
    )
  if (error) return <ErrorState message={error} onRetry={() => void reload()} />
  if (!plans?.length) return <p className={styles.centered}>Plans will be announced soon.</p>
  const saving = Math.max(0, ...groups.map(yearlySaving))

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      <BillingToggle value={interval} onChange={setBilling} saving={saving} />
      <div className={planStyles.plans}>
        {groups.map((g) => {
          const plan = planFor(g, interval)
          return plan ? (
            <SubscriptionPlanCard
              key={g.tier}
              tier={g.tier}
              plan={plan}
              featured={g.featured}
              saving={interval === 'Yearly' ? yearlySaving(g) : 0}
              cta={{ label: g.tier === 'Free' ? 'Start free' : `Get ${g.tier}`, to: '/register', variant: g.tier === 'Free' ? 'secondary' : 'premium' }}
            />
          ) : null
        })}
      </div>
      {comparison && groups.length > 1 && <SubscriptionComparison groups={groups} />}
    </div>
  )
}

export function FounderCard() {
  return (
    <div className={styles.founder}>
      <div className={styles.founderAvatar} aria-hidden>
        {initials(founder.name)}
      </div>
      <div className={styles.founderBody}>
        <Badge>{founder.title}</Badge>
        <h3>{founder.name}</h3>
        {founder.bio.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <blockquote>“{founder.quote}”</blockquote>
      </div>
    </div>
  )
}

/** Decorative QR-style graphic. It is an illustration only and does not encode a real URL. */
export function DecorativeQr({ size = 180 }: { size?: number }) {
  const n = 21
  const cells: ReactNode[] = []
  const finder = (r: number, c: number) =>
    (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7)
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (finder(r, c)) continue
      // Deterministic pseudo-random pattern
      if (((r * 31 + c * 17 + r * c) % 7) % 3 === 0) {
        cells.push(<rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} rx={0.2} />)
      }
    }
  }
  const eye = (x: number, y: number) => (
    <g key={`${x}-${y}`}>
      <rect x={x + 0.5} y={y + 0.5} width={6} height={6} rx={1.4} fill="none" stroke="currentColor" strokeWidth={1} />
      <rect x={x + 2} y={y + 2} width={3} height={3} rx={0.7} />
    </g>
  )
  return (
    <svg
      width={size}
      height={size}
      viewBox={`-1 -1 ${n + 2} ${n + 2}`}
      fill="currentColor"
      role="img"
      aria-label="Illustration of a QR code"
    >
      <rect x={-1} y={-1} width={n + 2} height={n + 2} rx={2} fill="#fff" />
      <g fill="#30243d" color="#30243d">
        {cells}
        {eye(0, 0)}
        {eye(n - 7, 0)}
        {eye(0, n - 7)}
      </g>
    </svg>
  )
}

export function CtaBanner({
  title,
  subtitle,
  secondary,
}: {
  title: string
  subtitle: string
  secondary?: { label: string; to: string }
}) {
  const { status, user } = useAuth()
  return (
    <section className={styles.section} aria-label={title}>
      <div className={styles.cta}>
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
        <div className={styles.ctaActions}>
          <Button to={status === 'authenticated' ? homeFor(user?.accountType) : '/register'} size="lg" variant="premium">
            {status === 'authenticated' ? 'Open Dashboard' : 'Get Started Now'}
          </Button>
          {secondary && (
            <Button to={secondary.to} size="lg" variant="light">
              {secondary.label}
            </Button>
          )}
        </div>
      </div>
    </section>
  )
}
