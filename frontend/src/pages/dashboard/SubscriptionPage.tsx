import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CircleCheck, Lock, ShieldCheck, XCircle } from 'lucide-react'
import { subscriptionApi } from '../../api/endpoints'
import { getErrorMessage } from '../../api/client'
import { config } from '../../config'
import { useAuth } from '../../context/AuthContext'
import { useAsync } from '../../hooks/useAsync'
import { publishSubscription } from '../../hooks/useSubscription'
import { formatDate, formatMoney } from '../../lib/format'
import { tierOf } from '../../lib/entitlements'
import { openRazorpayCheckout } from '../../lib/razorpay'
import type { CheckoutQuote, Plan, PlanTier } from '../../types/api'
import { Button } from '../../components/ui/Button'
import { Alert, ErrorState, PageLoader } from '../../components/ui/Feedback'
import { PageSkeleton, SkeletonRows } from '../../components/ui/PageSkeleton'
import { TextArea } from '../../components/ui/Field'
import { CardHeader, GlassCard, Modal } from '../../components/ui/Surface'
import { useToast } from '../../components/ui/Toast'
import { BillingToggle } from '../../components/subscription/BillingToggle'
import { PaymentHistory } from '../../components/subscription/PaymentHistory'
import { SubscriptionComparison } from '../../components/subscription/SubscriptionComparison'
import { SubscriptionPlanCard } from '../../components/subscription/SubscriptionPlanCard'
import { SubscriptionStatusCard } from '../../components/subscription/SubscriptionStatusCard'
import { groupPlans, planFor, yearlySaving } from '../../components/subscription/plans'
import sub from '../../components/subscription/Subscription.module.scss'
import styles from './Dashboard.module.scss'

const RANK: Record<PlanTier, number> = { Free: 0, Pro: 1, Business: 2 }
const PURPOSE: Record<string, string> = { new: 'New subscription', renewal: 'Renewal', upgrade: 'Upgrade', downgrade: 'Scheduled plan change' }

type Outcome = { tone: 'success' | 'error' | 'info'; text: string } | null

export default function SubscriptionPage() {
  const toast = useToast()
  const { user } = useAuth()
  const [params] = useSearchParams()
  const status = useAsync(() => subscriptionApi.status())
  const plans = useAsync(() => subscriptionApi.plans())
  const payments = useAsync(() => subscriptionApi.payments())
  const [interval, setBilling] = useState<'Monthly' | 'Yearly'>('Monthly')
  const [checkout, setCheckout] = useState<{ plan: Plan; quote: CheckoutQuote | null; loading: boolean; paying: boolean; error: string | null } | null>(null)
  const [outcome, setOutcome] = useState<Outcome>(null)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [cancelReason, setCancelReason] = useState('')
  const [cancelling, setCancelling] = useState(false)

  const groups = useMemo(() => groupPlans(plans.data ?? []), [plans.data])
  const saving = Math.max(0, ...groups.map(yearlySaving))
  const focus = params.get('plan')

  if ((status.loading && !status.data) || (plans.loading && !plans.data)) return <PageSkeleton shape="billing" label="Loading plans…" />
  if (status.error || plans.error || !status.data) {
    return <ErrorState message={status.error ?? plans.error ?? 'Unknown error'} onRetry={() => (void status.reload(), void plans.reload())} />
  }
  const s = status.data
  const e = s.entitlements
  const currentTier = tierOf(e)
  const unlocked = !!e.allFeaturesUnlocked
  const canCancel = e.isPaid && !e.inGracePeriod && s.displayStatus !== 'Cancelled' && !unlocked

  async function startCheckout(plan: Plan) {
    setOutcome(null)
    setCheckout({ plan, quote: null, loading: true, paying: false, error: null })
    try {
      const quote = await subscriptionApi.quote(plan.id)
      setCheckout({ plan, quote, loading: false, paying: false, error: null })
    } catch (err) {
      setCheckout({ plan, quote: null, loading: false, paying: false, error: getErrorMessage(err) })
    }
  }

  async function pay() {
    if (!checkout?.quote) return
    const { plan } = checkout
    setCheckout({ ...checkout, paying: true, error: null })
    let orderId: string | null = null
    try {
      const order = await subscriptionApi.createOrder(plan.id)
      orderId = order.orderId
      const gatewayResponse = await openRazorpayCheckout(order, config.appName)
      setOutcome({ tone: 'info', text: 'Verifying your payment securely…' })
      setCheckout(null)
      // Activation happens only after the backend verifies the Razorpay signature and amount.
      const verified = await subscriptionApi.verify(gatewayResponse)
      status.setData(verified)
      publishSubscription(verified)
      setOutcome({ tone: 'success', text: `Payment verified — ${plan.name} is active until ${formatDate(verified.renewalDate ?? verified.expiresAt)}.` })
      toast.success('Subscription confirmed!')
    } catch (err) {
      const text = getErrorMessage(err)
      if (orderId) void subscriptionApi.checkoutFailed(orderId, text)
      setCheckout(null)
      setOutcome({ tone: text === 'Payment cancelled.' ? 'info' : 'error', text: text === 'Payment cancelled.' ? 'Checkout closed — you have not been charged.' : text })
      void status.reload()
    } finally {
      void payments.reload()
    }
  }

  async function cancel() {
    setCancelling(true)
    try {
      const next = await subscriptionApi.cancel(cancelReason)
      status.setData(next)
      publishSubscription(next)
      setCancelOpen(false)
      toast.success('Your plan won’t renew. You keep your benefits until the end of the period.')
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setCancelling(false)
    }
  }

  function ctaFor(tier: PlanTier, plan: Plan) {
    if (tier === 'Free') return { label: currentTier === 'Free' ? 'Current plan' : 'Included', disabled: true, variant: 'secondary' as const }
    if (unlocked) return { label: 'Included free right now', disabled: true, variant: 'secondary' as const }
    const isCurrent = e.isPaid && e.planCode === plan.code
    const label =
      isCurrent ? 'Renew plan' : RANK[tier] > RANK[currentTier] ? `Upgrade to ${tier}` : RANK[tier] < RANK[currentTier] ? `Switch to ${tier}` : `Switch to ${plan.name}`
    return {
      label,
      onClick: () => void startCheckout(plan),
      loading: checkout?.plan.id === plan.id && checkout.loading,
      variant: tier === 'Business' || RANK[tier] > RANK[currentTier] ? ('premium' as const) : ('primary' as const),
    }
  }

  return (
    <>
      <div className={styles.pageHeader}>
        <div>
          <h1>Plans &amp; Billing</h1>
          <p>Upgrade for premium templates, advanced customization and analytics. Payments are processed securely by Razorpay.</p>
        </div>
      </div>

      <div className={styles.stack}>
        {unlocked && (
          <Alert tone="success">
            Good news — every template and feature is free for everyone right now, so there’s nothing to buy.
          </Alert>
        )}
        {outcome && (
          <Alert tone={outcome.tone}>
            {outcome.tone === 'success' ? <CircleCheck size={16} /> : outcome.tone === 'error' ? <XCircle size={16} /> : null} {outcome.text}
          </Alert>
        )}

        <SubscriptionStatusCard
          status={s}
          action={
            canCancel ? (
              <Button size="sm" variant="ghost" onClick={() => setCancelOpen(true)}>
                Cancel renewal
              </Button>
            ) : undefined
          }
        />

        <BillingToggle value={interval} onChange={setBilling} saving={saving} />

        <div className={sub.plans}>
          {groups.map((g) => {
            const plan = planFor(g, interval)
            if (!plan) return null
            return (
              <SubscriptionPlanCard
                key={g.tier}
                tier={g.tier}
                plan={plan}
                saving={interval === 'Yearly' ? yearlySaving(g) : 0}
                featured={g.featured}
                highlighted={!!focus && focus.toLowerCase() === g.tier.toLowerCase()}
                cta={ctaFor(g.tier, plan)}
              />
            )
          })}
        </div>
        <p className={sub.secure} style={{ justifyContent: 'center' }}>
          <ShieldCheck aria-hidden /> One-time payments, no auto-debit. Renew when you like — your QR code never changes.
        </p>

        <GlassCard>
          <CardHeader title="Compare plans" subtitle="Generated from each plan’s configured features and limits." />
          <SubscriptionComparison groups={groups} />
        </GlassCard>

        <GlassCard>
          <CardHeader title="Payment history" subtitle="Plans activate only after server-side verification of the payment." />
          {payments.error ? (
            <ErrorState message={payments.error} onRetry={payments.reload} />
          ) : !payments.data ? (
            <SkeletonRows count={3} />
          ) : (
            <PaymentHistory payments={payments.data} customer={user ? { name: user.fullName, email: user.email } : undefined} />
          )}
        </GlassCard>
      </div>

      <Modal
        open={!!checkout}
        title={checkout ? `Checkout — ${checkout.plan.name}` : ''}
        onClose={() => !checkout?.paying && setCheckout(null)}
        footer={
          checkout?.quote && (
            <Button variant="premium" icon={<Lock />} loading={checkout.paying} onClick={() => void pay()}>
              Pay {formatMoney(checkout.quote.amountInPaise, checkout.quote.currency)} securely
            </Button>
          )
        }
      >
        {checkout?.loading && <PageLoader label="Preparing your checkout…" />}
        {checkout?.error && <Alert tone="error">{checkout.error}</Alert>}
        {checkout?.quote && (
          <div className={sub.quote}>
            <div className={sub.quoteAmount}>
              <span>{PURPOSE[checkout.quote.purpose] ?? 'Purchase'}</span>
              <strong>{formatMoney(checkout.quote.amountInPaise, checkout.quote.currency)}</strong>
            </div>
            <p style={{ margin: 0 }}>{checkout.quote.message}</p>
            <dl className={sub.quoteRows}>
              <dt>Starts</dt>
              <dd>{formatDate(checkout.quote.startsAt)}</dd>
              <dt>Valid until</dt>
              <dd>{formatDate(checkout.quote.expiresAt)}</dd>
              {checkout.quote.bonusDays > 0 && (
                <>
                  <dt>Credit from current plan</dt>
                  <dd>+{checkout.quote.bonusDays} days</dd>
                </>
              )}
            </dl>
            <p className={sub.secure}>
              <ShieldCheck aria-hidden /> The amount is set by our server. Your plan activates only after Razorpay confirms the payment.
            </p>
          </div>
        )}
      </Modal>

      <Modal
        open={cancelOpen}
        title="Cancel renewal?"
        size="sm"
        onClose={() => setCancelOpen(false)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setCancelOpen(false)}>
              Keep my plan
            </Button>
            <Button variant="danger" loading={cancelling} onClick={() => void cancel()}>
              Cancel renewal
            </Button>
          </>
        }
      >
        <p style={{ marginTop: 0 }}>
          You keep {e.planName} until {formatDate(s.renewalDate ?? s.expiresAt)}. After that your profile switches to the free templates automatically — your QR code
          and link keep working.
        </p>
        <TextArea label="Anything we could do better? (optional)" value={cancelReason} onChange={(ev) => setCancelReason(ev.target.value)} rows={3} maxLength={500} />
      </Modal>
    </>
  )
}
