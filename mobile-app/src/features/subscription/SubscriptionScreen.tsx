import { useMemo, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { useLocalSearchParams } from 'expo-router'
import { getErrorMessage } from '@/api/client'
import { subscriptionApi } from '@/api/endpoints'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader } from '@/components/ui/Card'
import { Segmented } from '@/components/ui/Controls'
import { Alert, ErrorState, Loader, SkeletonList } from '@/components/ui/Feedback'
import { TextArea } from '@/components/ui/Field'
import { Lock, ShieldCheck } from '@/components/ui/icons'
import { Notice } from '@/components/ui/Notice'
import { Screen } from '@/components/ui/Screen'
import { Sheet } from '@/components/ui/Sheet'
import { Text } from '@/components/ui/Text'
import { config } from '@/config'
import { useAuth } from '@/context/AuthContext'
import { useUi } from '@/context/UiContext'
import { useAsync } from '@/hooks/useAsync'
import { publishSubscription } from '@/hooks/useSubscription'
import { tierOf } from '@/lib/entitlements'
import { formatDate, formatMoney } from '@/lib/format'
import { groupPlans, planFor, yearlySaving } from '@/lib/plans'
import { openRazorpayCheckout } from '@/lib/razorpay'
import { colors, radius } from '@/theme'
import type { CheckoutQuote, Plan, PlanTier } from '@/types/api'
import { PaymentHistory } from './PaymentHistory'
import { PlanCard } from './PlanCard'
import { PlanComparison } from './PlanComparison'
import { StatusCard } from './StatusCard'

const RANK: Record<PlanTier, number> = { Free: 0, Pro: 1, Business: 2 }
const PURPOSE: Record<string, string> = { new: 'New subscription', renewal: 'Renewal', upgrade: 'Upgrade', downgrade: 'Scheduled plan change' }

type Outcome = { tone: 'success' | 'error' | 'info'; text: string }

/** Plans, checkout and payment history for personal and business accounts. */
export function SubscriptionScreen({ base }: { base: string }) {
  const ui = useUi()
  const { user } = useAuth()
  const { plan: focus } = useLocalSearchParams<{ plan?: string }>()
  const status = useAsync(() => subscriptionApi.status())
  const plans = useAsync(() => subscriptionApi.plans())
  const payments = useAsync(() => subscriptionApi.payments())
  const [interval, setInterval] = useState<'Monthly' | 'Yearly'>('Monthly')
  const [checkout, setCheckout] = useState<{ plan: Plan; quote: CheckoutQuote | null; paying: boolean; error: string | null } | null>(null)
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const [cancelling, setCancelling] = useState<{ open: boolean; busy: boolean; reason: string }>({ open: false, busy: false, reason: '' })

  const groups = useMemo(() => groupPlans(plans.data ?? []), [plans.data])
  const saving = Math.max(0, ...groups.map(yearlySaving))
  const reload = () => Promise.all([status.reload(), plans.reload(), payments.reload()])

  if (!status.data || !plans.data) {
    const error = status.error ?? plans.error
    return (
      <Screen title="Plans & Billing" back={base}>
        {error ? <ErrorState message={error} onRetry={() => void reload()} /> : <Loader label="Loading plans…" />}
      </Screen>
    )
  }

  const s = status.data
  const e = s.entitlements
  const current = tierOf(e)
  const unlocked = !!e.allFeaturesUnlocked
  const canCancel = e.isPaid && !e.inGracePeriod && s.displayStatus !== 'Cancelled' && !unlocked

  async function startCheckout(plan: Plan) {
    setOutcome(null)
    setCheckout({ plan, quote: null, paying: false, error: null })
    try {
      const quote = await subscriptionApi.quote(plan.id)
      setCheckout((c) => (c?.plan.id === plan.id ? { ...c, quote } : c))
    } catch (err) {
      setCheckout((c) => (c?.plan.id === plan.id ? { ...c, error: getErrorMessage(err) } : c))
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
      const answer = await openRazorpayCheckout(order)
      setCheckout(null)
      setOutcome({ tone: 'info', text: 'Verifying your payment securely…' })
      // The plan only starts once the server has checked Razorpay's signature and the amount.
      const verified = await subscriptionApi.verify(answer)
      status.setData(verified)
      publishSubscription(verified)
      setOutcome({ tone: 'success', text: `Payment verified — ${plan.name} is active until ${formatDate(verified.renewalDate ?? verified.expiresAt)}.` })
      ui.toast.success('Subscription confirmed!')
    } catch (err) {
      const text = getErrorMessage(err)
      if (orderId) void subscriptionApi.checkoutFailed(orderId, text).catch(() => {})
      setCheckout(null)
      const closed = text === 'Payment cancelled.'
      setOutcome({ tone: closed ? 'info' : 'error', text: closed ? 'Checkout closed — you have not been charged.' : text })
      void status.reload()
    } finally {
      void payments.reload()
    }
  }

  async function cancel() {
    setCancelling((c) => ({ ...c, busy: true }))
    try {
      const next = await subscriptionApi.cancel(cancelling.reason.trim())
      status.setData(next)
      publishSubscription(next)
      setCancelling({ open: false, busy: false, reason: '' })
      ui.toast.success('Your plan won’t renew. You keep your benefits until the end of the period.')
    } catch (err) {
      ui.toast.error(getErrorMessage(err))
      setCancelling((c) => ({ ...c, busy: false }))
    }
  }

  function cta(tier: PlanTier, plan: Plan) {
    const fixed = (label: string) => (
      <Button variant="secondary" disabled>
        {label}
      </Button>
    )
    if (tier === 'Free') return fixed(current === 'Free' ? 'Current plan' : 'Included')
    if (unlocked) return fixed('Included free right now')
    const mine = e.isPaid && e.planCode === plan.code
    if (!config.paymentsEnabled) return mine ? fixed('Current plan') : undefined
    const label = mine ? 'Renew plan' : RANK[tier] > RANK[current] ? `Upgrade to ${tier}` : RANK[tier] < RANK[current] ? `Switch to ${tier}` : `Switch to ${plan.name}`
    return (
      <Button variant={tier === 'Business' || RANK[tier] > RANK[current] ? 'premium' : 'primary'} disabled={!!checkout} onPress={() => void startCheckout(plan)}>
        {label}
      </Button>
    )
  }

  const quote = checkout?.quote
  return (
    <Screen title="Plans & Billing" subtitle="Payments are handled securely by Razorpay" back={base} onRefresh={reload}>
      {unlocked && <Alert tone="success">Good news — every design and feature is free for everyone right now, so there’s nothing to buy.</Alert>}
      <Notice tone={outcome?.tone} text={outcome?.text} />
      <StatusCard
        status={s}
        action={
          canCancel ? (
            <Button size="sm" variant="light" onPress={() => setCancelling({ open: true, busy: false, reason: '' })}>
              Cancel renewal
            </Button>
          ) : undefined
        }
      />
      {!config.paymentsEnabled && !unlocked && <Alert tone="info">Plans can’t be bought inside this app.</Alert>}
      <Segmented
        value={interval}
        onChange={setInterval}
        options={[
          { value: 'Monthly', label: 'Monthly' },
          { value: 'Yearly', label: 'Yearly', badge: saving > 0 ? `Save up to ${saving}%` : undefined },
        ]}
      />
      {groups.map((g) => {
        const plan = planFor(g, interval)
        return plan ? (
          <PlanCard key={g.tier} tier={g.tier} plan={plan} featured={g.featured} highlighted={focus?.toLowerCase() === g.tier.toLowerCase()} saving={interval === 'Yearly' ? yearlySaving(g) : 0} cta={cta(g.tier, plan)} />
        ) : null
      })}
      <View style={styles.secure}>
        <ShieldCheck size={16} color={colors.success} />
        <Text variant="caption" style={{ flexShrink: 1 }}>
          One-time payments, no auto-debit. Renew when you like — your QR code never changes.
        </Text>
      </View>

      <Card style={{ gap: 14 }}>
        <CardHeader title="Compare plans" subtitle="What you get with each plan." />
        <PlanComparison groups={groups} />
      </Card>

      <Card style={{ gap: 6 }}>
        <CardHeader title="Payment history" subtitle="Plans activate only after our server has verified the payment." />
        {payments.data ? (
          <PaymentHistory payments={payments.data} customer={user ? { name: user.fullName, email: user.email } : undefined} />
        ) : payments.error ? (
          <ErrorState message={payments.error} onRetry={() => void payments.reload()} />
        ) : (
          <SkeletonList rows={2} height={52} />
        )}
      </Card>

      <Sheet
        open={!!checkout}
        onClose={() => setCheckout(null)}
        dismissable={!checkout?.paying}
        title={checkout ? `Checkout — ${checkout.plan.name}` : undefined}
        footer={
          quote ? (
            <Button variant="premium" icon={Lock} style={{ flex: 1 }} loading={checkout.paying} onPress={() => void pay()}>
              {`Pay ${formatMoney(quote.amountInPaise, quote.currency)} securely`}
            </Button>
          ) : undefined
        }
      >
        {checkout?.error ? (
          <Alert tone="error">{checkout.error}</Alert>
        ) : quote ? (
          <View style={{ gap: 14 }}>
            <View style={styles.amount}>
              <Text variant="small">{PURPOSE[quote.purpose] ?? 'Purchase'}</Text>
              <Text variant="display" weight="bold" size={32}>
                {formatMoney(quote.amountInPaise, quote.currency)}
              </Text>
            </View>
            {quote.message ? <Text variant="small">{quote.message}</Text> : null}
            <Line label="Starts" value={formatDate(quote.startsAt)} />
            <Line label="Valid until" value={formatDate(quote.expiresAt)} />
            {quote.bonusDays > 0 && <Line label="Credit from current plan" value={`+${quote.bonusDays} days`} />}
            <View style={styles.secure}>
              <ShieldCheck size={16} color={colors.success} />
              <Text variant="caption" style={{ flexShrink: 1 }}>
                The amount is set by our server. Your plan activates only after Razorpay confirms the payment.
              </Text>
            </View>
          </View>
        ) : (
          <Loader label="Preparing your checkout…" />
        )}
      </Sheet>

      <Sheet
        open={cancelling.open}
        onClose={() => setCancelling((c) => ({ ...c, open: false }))}
        dismissable={!cancelling.busy}
        title="Cancel renewal?"
        footer={
          <>
            <Button variant="ghost" onPress={() => setCancelling((c) => ({ ...c, open: false }))}>
              Keep my plan
            </Button>
            <Button variant="danger" style={{ flex: 1 }} loading={cancelling.busy} onPress={() => void cancel()}>
              Cancel renewal
            </Button>
          </>
        }
      >
        <View style={{ gap: 14 }}>
          <Text variant="small">
            You keep {e.planName} until {formatDate(s.renewalDate ?? s.expiresAt)}. After that your cards switch to a free design by themselves. Your QR code and your link keep working.
          </Text>
          <TextArea label="Anything we could do better? (optional)" rows={3} maxLength={500} value={cancelling.reason} onChangeText={(reason) => setCancelling((c) => ({ ...c, reason }))} />
        </View>
      </Sheet>
    </Screen>
  )
}

const Line = ({ label, value }: { label: string; value: string }) => (
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
    <Text variant="small">{label}</Text>
    <Text variant="label" weight="semibold">
      {value}
    </Text>
  </View>
)

const styles = StyleSheet.create({
  secure: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 8 },
  amount: { alignItems: 'center', gap: 4, padding: 18, borderRadius: radius.lg, backgroundColor: colors.lavender },
})
