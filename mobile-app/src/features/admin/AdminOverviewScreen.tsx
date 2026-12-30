import { adminApi } from '@/api/endpoints'
import { BarBreakdown } from '@/components/charts/BarBreakdown'
import { StatTile } from '@/components/charts/StatTile'
import { TrendChart } from '@/components/charts/TrendChart'
import { Card, CardHeader } from '@/components/ui/Card'
import { ErrorState, SkeletonList } from '@/components/ui/Feedback'
import { Grid } from '@/components/ui/Grid'
import { CircleAlert, CreditCard, Eye, IndianRupee, QrCode, Users } from '@/components/ui/icons'
import { Screen } from '@/components/ui/Screen'
import { Text } from '@/components/ui/Text'
import { useAsync, useReloadOnFocus } from '@/hooks/useAsync'
import { formatMoney, groupDigits } from '@/lib/format'
import type { AdminAnalytics } from '@/types/admin'

/** Platform numbers; every figure comes from live records. */
export function AdminOverviewScreen() {
  const { data, error, reload } = useAsync(() => adminApi.analytics())
  useReloadOnFocus(reload)
  return (
    <Screen inTabs title="Admin panel" subtitle="Live numbers from the whole platform" onRefresh={reload}>
      {data ? <Content a={data} /> : error ? <ErrorState message={error} onRetry={() => void reload()} /> : <SkeletonList rows={4} height={118} />}
    </Screen>
  )
}

function Content({ a }: { a: AdminAnalytics }) {
  return (
    <>
      <Grid min={150} max={3} gap={11}>
        <StatTile icon={Users} label="Total users" value={groupDigits(a.totalUsers)} hint={`${groupDigits(a.personalUsers)} personal · ${groupDigits(a.businessUsers)} business`} />
        <StatTile icon={CreditCard} label="Active subscriptions" value={groupDigits(a.activeSubscriptions)} hint={`${groupDigits(a.premiumUsers)} premium · ${groupDigits(a.freeUsers)} free users`} />
        <StatTile icon={IndianRupee} gold label="Revenue (30 days)" value={formatMoney(a.revenueLast30DaysInPaise)} hint={`${formatMoney(a.revenueInPaise)} all time`} />
        <StatTile icon={CircleAlert} label="Failed payments (30 days)" value={groupDigits(a.failedPaymentsLast30Days)} hint="Closed or declined checkouts" />
        <StatTile icon={Eye} label="Profile views" value={groupDigits(a.profileViews)} hint={`${groupDigits(a.profileDirectOpens)} direct opens (QR / typed)`} />
        <StatTile icon={QrCode} label="Business QR scans" value={groupDigits(a.businessQrScans)} hint={`${groupDigits(a.totalBusinesses)} businesses · ${groupDigits(a.totalProfiles)} profile modes`} />
      </Grid>

      <Card style={{ gap: 14 }}>
        <CardHeader title="Revenue" subtitle="Last 30 days" />
        {a.revenue.length ? (
          <TrendChart title="Daily revenue" series={[{ key: 'rev', label: 'Revenue', color: '#6b3fa0' }]} points={a.revenue.map((r) => ({ date: r.day, values: { rev: Math.round(r.amountInPaise / 100) } }))} format={(v) => `₹${groupDigits(v)}`} />
        ) : (
          <Text variant="small">No captured payments in the last 30 days.</Text>
        )}
      </Card>

      <Card style={{ gap: 14 }}>
        <CardHeader title="Active subscriptions by plan" />
        {a.subscriptionsByPlan.length ? <BarBreakdown items={a.subscriptionsByPlan.map((p) => ({ key: p.name, label: p.name, value: p.count }))} /> : <Text variant="small">No active paid subscriptions yet.</Text>}
      </Card>

      <Card style={{ gap: 14 }}>
        <CardHeader title="Template usage" subtitle="How many profiles and storefronts use each design" />
        {a.popularTemplates.length ? (
          <BarBreakdown items={a.popularTemplates.map((t) => ({ key: t.key, label: t.name, value: t.count, hint: t.requiredTier === 'Free' ? 'Free' : t.requiredTier === 'Business' ? 'Business' : 'Premium' }))} />
        ) : (
          <Text variant="small">No templates are in use yet.</Text>
        )}
      </Card>
    </>
  )
}
