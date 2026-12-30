import { Children, cloneElement, isValidElement, useMemo, useRef, useState, type CSSProperties, type ReactElement, type ReactNode } from 'react'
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
import { PhotoWall } from '../../components/ui/PhotoWall'
import { Button } from '../../components/ui/Button'
import { Badge, ErrorState } from '../../components/ui/Feedback'
import { PageSkeleton } from '../../components/ui/PageSkeleton'
import { subscriptionApi } from '../../api/endpoints'
import { useAsync } from '../../hooks/useAsync'
import { useAuth } from '../../context/AuthContext'
import { homeOf } from '../../lib/accounts'
import { initials } from '../../lib/format'
import { founder, type FeatureItem } from '../../content/siteContent'
import { useRevealOnScroll } from '../../hooks/useRevealOnScroll'
import { stagger } from '../../lib/motion'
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

/** Wraps an inner page: everything marked `data-reveal` in it slides in as it scrolls into view. */
export function RevealPage({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useRevealOnScroll(ref, styles.revealReady!)
  return <div ref={ref}>{children}</div>
}

/** Highlights a word in a display headline with a soft brand-coloured pill. */
export function Mark({ children, tone = 'lavender' }: { children: ReactNode; tone?: 'lavender' | 'gold' }) {
  return (
    <span className={tone === 'gold' ? `${styles.mark} ${styles.markGold}` : styles.mark} data-mark>
      {children}
    </span>
  )
}

/** Puts every word of a headline into its own box, so the reveal styles can bring them in one after the other. */
function inWords(title: ReactNode) {
  let n = 0
  const split = (node: ReactNode): ReactNode =>
    Children.map(node, (child) => {
      if (isValidElement(child)) {
        const element = child as ReactElement<{ children?: ReactNode }>
        return cloneElement(element, undefined, split(element.props.children))
      }
      if (typeof child !== 'string') return child
      return child.split(/(\s+)/).map((part, i) =>
        part.trim() ? (
          <span key={i} data-word="" style={stagger(n++)}>
            {part}
          </span>
        ) : (
          part
        ),
      )
    })
  return split(title)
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
    <div className={[styles.sectionHeading, align === 'left' && styles.left].filter(Boolean).join(' ')} data-reveal="group">
      {eyebrow && <span className={styles.eyebrow}>{eyebrow}</span>}
      <h2 id={id}>{inWords(title)}</h2>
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
    return <PageSkeleton shape="plans" label="Loading plans" header={false} />
  if (error) return <ErrorState message={error} onRetry={() => void reload()} />
  if (!plans?.length) return <p className={styles.centered}>Plans will be announced soon.</p>
  const saving = Math.max(0, ...groups.map(yearlySaving))

  return (
    // minmax(0, …): the wide comparison table scrolls by itself instead of stretching the plan cards on phones.
    <div style={{ display: 'grid', gap: 24, gridTemplateColumns: 'minmax(0, 1fr)' }}>
      <BillingToggle value={interval} onChange={setBilling} saving={saving} />
      <div className={planStyles.plans} data-reveal="group">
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
      {comparison && groups.length > 1 && (
        <div data-reveal="">
          <SubscriptionComparison groups={groups} />
        </div>
      )}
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

/**
 * Decorative QR-style graphic. It is an illustration only and does not encode a real URL.
 * With `building` the dots appear one after the other: `false` waits with an empty code, `true` starts.
 */
export function DecorativeQr({ size = 180, building }: { size?: number; building?: boolean }) {
  const n = 21
  const cells: ReactNode[] = []
  const turn = (ms: number) => (building === undefined ? undefined : ({ '--at': `${ms}ms` } as CSSProperties))
  const finder = (r: number, c: number) =>
    (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7)
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (finder(r, c)) continue
      // Deterministic pseudo-random pattern
      if (((r * 31 + c * 17 + r * c) % 7) % 3 === 0) {
        cells.push(<rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} rx={0.2} style={turn(260 + (r + c) * 34)} />)
      }
    }
  }
  const eye = (x: number, y: number, ms: number) => (
    <g key={`${x}-${y}`} style={turn(ms)}>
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
      <g fill="#30243d" color="#30243d" className={building === undefined ? undefined : building ? styles.qrBuilding : styles.qrWaiting}>
        {cells}
        {eye(0, 0, 0)}
        {eye(n - 7, 0, 150)}
        {eye(0, n - 7, 300)}
      </g>
    </svg>
  )
}

export function CtaBanner({
  title,
  subtitle,
  secondary,
  visual,
}: {
  title: string
  subtitle: string
  secondary?: { label: string; to: string }
  /** Stands next to the text and moves in while scrolling. */
  visual?: ReactNode
}) {
  const { status, user } = useAuth()
  return (
    <section className={styles.section} aria-label={title}>
      <div className={visual ? `${styles.cta} ${styles.ctaWithVisual}` : styles.cta} data-reveal="" data-grow="">
        <PhotoWall variant="band" />
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
        <div className={styles.ctaActions}>
          <Button to={status === 'authenticated' ? homeOf(user) : '/register'} size="lg" variant="premium">
            {status === 'authenticated' ? 'Open Dashboard' : 'Get Started Now'}
          </Button>
          {secondary && (
            <Button to={secondary.to} size="lg" variant="light">
              {secondary.label}
            </Button>
          )}
        </div>
        {visual && <div className={styles.ctaVisual}>{visual}</div>}
      </div>
    </section>
  )
}
