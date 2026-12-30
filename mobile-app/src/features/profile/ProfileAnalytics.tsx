import { useMemo, useState } from 'react'
import { View } from 'react-native'
import { router } from 'expo-router'
import { analyticsApi } from '@/api/endpoints'
import { BarBreakdown } from '@/components/charts/BarBreakdown'
import { DaysPicker, type Days } from '@/components/charts/DaysPicker'
import { StatTile } from '@/components/charts/StatTile'
import { TrendChart } from '@/components/charts/TrendChart'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader } from '@/components/ui/Card'
import { Alert, ErrorState, SkeletonList } from '@/components/ui/Feedback'
import { Grid } from '@/components/ui/Grid'
import { Crown, Eye, MousePointerClick, QrCode, Share2, UserPlus } from '@/components/ui/icons'
import { Text } from '@/components/ui/Text'
import { useAsync, useReloadOnFocus } from '@/hooks/useAsync'
import { formatCount } from '@/lib/insights'

const SERIES = [
  { key: 'views', label: 'Views', color: '#6b3fa0' },
  { key: 'directOpens', label: 'QR / direct', color: '#c49a3a' },
  { key: 'contactClicks', label: 'Contact clicks', color: '#1e8e5a' },
]
const CHANNELS: Record<string, string> = { phone: 'Calls', whatsapp: 'WhatsApp', email: 'Email', directions: 'Directions', website: 'Website' }

/** Visits to the owner's public profile; daily charts depend on the plan. */
export function ProfileAnalytics() {
  const [days, setDays] = useState<Days>(30)
  const { data, error, reload } = useAsync(() => analyticsApi.profile(days), [days], `analytics-${days}`)
  useReloadOnFocus(reload)
  const points = useMemo(() => data?.series.map((p) => ({ date: p.day, values: { views: p.views, directOpens: p.directOpens, contactClicks: p.contactClicks } })) ?? [], [data])

  return (
    <Card style={{ gap: 14 }}>
      <CardHeader title="Your visitors" subtitle={`The last ${days} days. Your own visits don’t count.`} />
      <DaysPicker value={days} onChange={setDays} />
      {!data ? (
        error ? (
          <ErrorState message={error} onRetry={() => void reload()} />
        ) : (
          <SkeletonList rows={2} height={92} />
        )
      ) : !data.views && !data.directOpens && !data.contactClicks && !data.contactSaves && !data.shares ? (
        <Alert tone="info">No visits in this time yet. Share your QR code or your link, and they are counted here.</Alert>
      ) : (
        <>
          <Grid min={140} max={5} gap={10} fill>
            <StatTile icon={Eye} label="Profile views" value={formatCount(data.views)} />
            <StatTile icon={QrCode} label="QR scans & direct opens" value={formatCount(data.directOpens)} />
            <StatTile icon={MousePointerClick} label="Contact clicks" value={formatCount(data.contactClicks)} />
            <StatTile icon={UserPlus} label="Contacts saved" value={formatCount(data.contactSaves)} />
            <StatTile icon={Share2} label="Shares" value={formatCount(data.shares)} />
          </Grid>
          {data.enabled ? (
            <>
              <Text variant="h3">Daily visitors</Text>
              <TrendChart points={points} series={SERIES} title="Daily visitors" />
              {data.topChannels.length > 0 && (
                <>
                  <Text variant="h3">How people contacted you</Text>
                  <BarBreakdown items={data.topChannels.map((c) => ({ key: c.key, label: CHANNELS[c.key] ?? c.key, value: c.value }))} />
                </>
              )}
            </>
          ) : (
            <View style={{ gap: 12 }}>
              <Alert tone="info">Daily charts and contact-channel breakdown are included in Pro.</Alert>
              <Button variant="premium" icon={Crown} onPress={() => router.push('/personal/subscription?plan=pro')}>
                See plans
              </Button>
            </View>
          )}
        </>
      )}
    </Card>
  )
}
