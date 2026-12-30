import { useState } from 'react'
import { businessApi } from '@/api/businessApi'
import { BarBreakdown } from '@/components/charts/BarBreakdown'
import { DaysPicker, type Days } from '@/components/charts/DaysPicker'
import { StatTile } from '@/components/charts/StatTile'
import { TrendChart } from '@/components/charts/TrendChart'
import { Card, CardHeader } from '@/components/ui/Card'
import { ErrorState, SkeletonList } from '@/components/ui/Feedback'
import { Grid } from '@/components/ui/Grid'
import { Screen } from '@/components/ui/Screen'
import { Text } from '@/components/ui/Text'
import { useBusiness } from '@/context/BusinessContext'
import { useAsync } from '@/hooks/useAsync'
import { useAutoRefresh } from '@/hooks/useAutoRefresh'
import { delta, formatCount, SERIES_COLORS, shortDate } from '@/lib/insights'
import type { AnalyticsTotals, BusinessAnalytics } from '@/types/business'
import { kpis } from './insights'
import { TopProducts } from './TopProducts'

const ACTIONS: { key: keyof AnalyticsTotals; label: string }[] = [
  { key: 'whatsAppClicks', label: 'WhatsApp' },
  { key: 'callClicks', label: 'Call' },
  { key: 'websiteClicks', label: 'Website' },
  { key: 'directionsClicks', label: 'Directions' },
  { key: 'shareClicks', label: 'Share' },
]

export function AnalyticsScreen() {
  const { business, base } = useBusiness()
  const [days, setDays] = useState<Days>(30)
  const { data, error, reload, setData } = useAsync(() => businessApi.analytics(business.id, days), [business.id, days])
  useAutoRefresh(() => businessApi.analytics(business.id, days), setData, { intervalMs: 60_000 })
  return (
    <Screen title="Visitors" subtitle={business.name} back={base} onRefresh={reload} toolbar={<DaysPicker value={days} onChange={setDays} />}>
      <Text variant="small">How people find {business.name} and what they tap. Compared with the {days} days before.</Text>
      {data ? <Content data={data} /> : error ? <ErrorState message={error} onRetry={() => void reload()} /> : <SkeletonList rows={4} height={118} />}
    </Screen>
  )
}

function Content({ data: a }: { data: BusinessAnalytics }) {
  const actions = ACTIONS.map((x) => ({ key: x.key, label: x.label, value: a.totals[x.key] })).sort((x, y) => y.value - x.value)
  return (
    <>
      <Grid min={150} max={4} fill>
        {kpis(a.totals, a.previousTotals).map((k) => (
          <StatTile key={k.key} icon={k.icon} gold={k.gold} label={k.label} value={formatCount(k.value)} delta={delta(k.value, k.previous)} hint={k.hint} />
        ))}
      </Grid>
      <Card style={{ gap: 4 }}>
        <CardHeader title="Day by day" subtitle={`${shortDate(a.from)} – ${shortDate(a.to)}`} />
        <TrendChart
          title="Daily traffic"
          points={a.daily.map((p) => ({ date: p.date, values: { views: p.views, scans: p.scans, visitors: p.visitors } }))}
          series={[
            { key: 'views', label: 'Profile views', color: SERIES_COLORS.views },
            { key: 'scans', label: 'QR scans', color: SERIES_COLORS.scans },
            { key: 'visitors', label: 'Unique visitors', color: SERIES_COLORS.visitors },
          ]}
        />
      </Card>
      <Card>
        <CardHeader title="Customer actions" subtitle="Taps on the buttons of your page" />
        {actions.every((x) => x.value === 0) ? <Text variant="small">No taps on your contact buttons in this period yet.</Text> : <BarBreakdown items={actions} />}
      </Card>
      <Card>
        <CardHeader title="Top viewed products" subtitle={`Last ${a.days} days`} />
        <TopProducts items={a.topProducts} />
      </Card>
      <Text variant="caption">
        Analytics are anonymous: we never store visitors’ IP addresses or identities. Search-engine bots, link previews and visits from your own team aren’t counted, and repeat actions by the same visitor within 30 minutes count once. Unique visitors are counted per day.
      </Text>
    </>
  )
}
