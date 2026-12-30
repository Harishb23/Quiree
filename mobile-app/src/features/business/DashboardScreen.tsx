import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { router } from 'expo-router'
import { FadeInDown } from 'react-native-reanimated'
import { businessApi } from '@/api/businessApi'
import { NextSteps } from '@/components/NextSteps'
import { StatTile } from '@/components/charts/StatTile'
import { TrendChart } from '@/components/charts/TrendChart'
import { Img } from '@/components/ui/Avatar'
import { Button, IconButton } from '@/components/ui/Button'
import { Card, CardHeader, IconTile, ListRow } from '@/components/ui/Card'
import { categoryIcon } from '@/components/ui/CategoryIcon'
import { Alert, Badge, ErrorState, SkeletonList } from '@/components/ui/Feedback'
import { Grid } from '@/components/ui/Grid'
import { ArrowLeft, ChartColumn, ChevronRight, ExternalLink, Images, Inbox, Package, Pencil, QrCode, Rocket, Star, Tag, Wrench, type LucideIcon } from '@/components/ui/icons'
import { MotionView } from '@/components/ui/MotionView'
import { Press } from '@/components/ui/Press'
import { goBack, Screen } from '@/components/ui/Screen'
import { Text } from '@/components/ui/Text'
import { useBusiness } from '@/context/BusinessContext'
import { useAsync } from '@/hooks/useAsync'
import { useAutoRefresh } from '@/hooks/useAutoRefresh'
import { enquiryStatus, OFFER_STATES } from '@/lib/business'
import { formatDate, plural } from '@/lib/format'
import { delta, formatCount, relativeTime, SERIES_COLORS, shortDate } from '@/lib/insights'
import { shopProgress } from '@/lib/nextSteps'
import { colors, radius } from '@/theme'
import type { BusinessDashboard } from '@/types/business'
import { activityIcon, isKeyActivity, kpis, offerValue } from './insights'
import { TopProducts } from './TopProducts'
import { useGoOnline } from './useGoOnline'

/** The business at a glance: visits, enquiries, what is still missing and what happened lately. */
export function DashboardScreen() {
  const { business, base, can, reload: reloadBusiness } = useBusiness()
  const { data, error, reload, setData } = useAsync(() => businessApi.dashboard(business.id), [business.id], `dashboard-${business.id}`)
  useAutoRefresh(() => businessApi.dashboard(business.id), setData, { intervalMs: 60_000 })
  const { busy, goOnline } = useGoOnline()
  const published = business.status === 'Published'
  return (
    <Screen
      inTabs
      onRefresh={() => Promise.all([reload(), reloadBusiness()])}
      header={
        <View style={styles.head}>
          <IconButton icon={ArrowLeft} label="Back to my businesses" tone="soft" size={40} onPress={() => goBack('/manage')} />
          {business.logoUrl ? <Img src={business.logoUrl} style={styles.logo} /> : <IconTile icon={categoryIcon(business.categoryIcon)} size={42} />}
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text variant="h3" size={17} weight="bold" numberOfLines={1}>
              {business.name}
            </Text>
            <Text variant="caption" numberOfLines={1}>
              {[business.categoryName, business.city].filter(Boolean).join(' · ')}
            </Text>
          </View>
          <Badge tone={published ? 'green' : 'gray'} style={{ alignSelf: 'center' }}>
            {published ? 'Online' : 'Draft'}
          </Badge>
        </View>
      }
    >
      <QuickActions />
      {!published && !can('Manager') && (
        <Alert tone="info">This page is still a draft. Customers can’t see it until the owner or a manager puts it online.</Alert>
      )}
      {data && can('Manager') && (
        <NextSteps
          name={`steps-hidden-${business.id}`}
          title={published ? 'Make your page complete' : 'Get your page online'}
          note={published ? undefined : 'Customers can’t see it yet. Your QR code opens it once it is online.'}
          progress={shopProgress(data.completion.missing.filter((m) => published || !m.startsWith('Publish')), base)}
          action={
            !published && (
              <Button variant="premium" icon={Rocket} loading={busy} onPress={goOnline}>
                Put my page online
              </Button>
            )
          }
        />
      )}
      {data ? <Content data={data} /> : error ? <ErrorState message={error} onRetry={() => void reload()} /> : <SkeletonList rows={4} height={118} />}
    </Screen>
  )
}

function QuickActions() {
  const { business, can, base } = useBusiness()
  const go = (path: string) => router.push(path as never)
  return (
    <View style={{ flexDirection: 'row' }}>
      {can('Manager') && <Quick icon={Pencil} label="Edit page" onPress={() => go(`${base}/profile`)} />}
      {business.status === 'Published' && <Quick icon={ExternalLink} label="See my page" onPress={() => go(`/business/${business.slug}?from=app`)} />}
      <Quick icon={ChartColumn} label="Visitors" onPress={() => go(`${base}/analytics`)} />
      <Quick icon={Star} label="Reviews" onPress={() => go(`${base}/reviews`)} />
      {business.status !== 'Published' && <Quick icon={QrCode} label="QR code" onPress={() => router.navigate(`${base}/qr` as never)} />}
    </View>
  )
}

function Quick({ icon, label, onPress }: { icon: LucideIcon; label: string; onPress: () => void }) {
  return (
    <Press onPress={onPress} style={styles.quick}>
      <IconTile icon={icon} size={50} style={styles.quickIcon} />
      <Text variant="caption" weight="medium" align="center" color={colors.text} maxFontSizeMultiplier={1.2}>
        {label}
      </Text>
    </Press>
  )
}

function Content({ data: d }: { data: BusinessDashboard }) {
  const { can, base } = useBusiness()
  const a = d.analytics
  const figures = kpis(a.totals, a.previousTotals)
  /** Nothing has happened yet: a page full of zeros helps nobody. */
  const quiet = figures.every((k) => !k.value && !k.previous)
  const manager = can('Manager')
  const push = (path: string) => router.push(`${base}${path}` as never)
  const tab = (path: string) => router.navigate(`${base}${path}` as never)
  const enquiries = (
    <Card>
      <CardHeader
        title="Recent enquiries"
        subtitle={d.newEnquiries > 0 ? `${plural(d.newEnquiries, 'new enquiry', 'new enquiries')} waiting` : 'You’re all caught up'}
        action={manager && d.recentEnquiries.length > 0 ? <Link label="See all" onPress={() => tab('/enquiries')} /> : undefined}
      />
      {!manager ? (
        <Text variant="small">Enquiry details are visible to the owner and managers.</Text>
      ) : d.recentEnquiries.length === 0 ? (
        <Text variant="small">No enquiries yet. Customers can send one from your page.</Text>
      ) : (
        d.recentEnquiries.map((e, i, list) => (
          <Press key={e.id} onPress={() => push(`/enquiry/${e.id}`)} scaleTo={0.985} accessibilityLabel={`Enquiry from ${e.customerName}: ${e.subject}`} style={[styles.enquiry, i < list.length - 1 && styles.line]}>
            <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
              <Text variant="label" size={15} numberOfLines={1}>
                {e.customerName}
              </Text>
              <Text variant="small" numberOfLines={1}>
                {e.subject}
              </Text>
            </View>
            <View style={{ alignItems: 'flex-end', gap: 4 }}>
              <Badge tone={enquiryStatus(e.status).tone} style={{ alignSelf: 'flex-end' }}>
                {enquiryStatus(e.status).label}
              </Badge>
              <Text variant="caption">{relativeTime(e.createdAt)}</Text>
            </View>
          </Press>
        ))
      )}
    </Card>
  )
  return (
    <>
      {/* Someone is waiting for an answer: that comes before any figures. */}
      {!!d.newEnquiries && enquiries}
      {quiet ? (
        d.business.status === 'Published' && (
          <Card style={{ gap: 12 }}>
            <CardHeader icon={ChartColumn} title="No visits yet" subtitle="Put your QR code on the counter or share it. Visits, calls and enquiries are counted here." />
            <Button variant="secondary" icon={QrCode} onPress={() => router.push(`/shop-qr/${d.business.id}` as never)}>
              Show my QR code
            </Button>
          </Card>
        )
      ) : (
        <>
          <MotionView entering={FadeInDown.duration(380)} style={{ gap: 12 }}>
            <Text variant="small">The last {a.days} days, compared with the {a.days} days before.</Text>
            <Grid min={150} max={4} fill>
              {figures.map((k) => (
                <StatTile key={k.key} icon={k.icon} gold={k.gold} label={k.label} value={formatCount(k.value)} delta={delta(k.value, k.previous)} hint={k.hint} />
              ))}
            </Grid>
          </MotionView>

          <Card style={{ gap: 4 }}>
            <CardHeader title="Visits and scans" subtitle={`Each day, ${shortDate(a.from)} – ${shortDate(a.to)}`} />
            <TrendChart
              title="Visits and scans per day"
              points={a.daily.map((p) => ({ date: p.date, values: { views: p.views, scans: p.scans } }))}
              series={[
                { key: 'views', label: 'Profile views', color: SERIES_COLORS.views },
                { key: 'scans', label: 'QR scans', color: SERIES_COLORS.scans },
              ]}
            />
          </Card>
        </>
      )}

      {!d.newEnquiries && (d.recentEnquiries.length > 0 || d.business.status === 'Published') && enquiries}

      <Card list>
        <ListRow
          icon={QrCode}
          gold
          title={d.qrEnabled ? 'QR code active' : 'QR code disabled'}
          subtitle={!d.qrEnabled ? 'Scans show a “turned off” message.' : d.business.status === 'Published' ? `${plural(a.totals.qrScans, 'scan')} in the last ${a.days} days` : 'Opens your page once it is online.'}
          onPress={() => tab('/qr')}
          last={d.pendingReviews === 0}
        />
        {d.pendingReviews > 0 && <ListRow icon={Star} title={`${plural(d.pendingReviews, 'review')} awaiting approval`} onPress={() => push('/reviews')} last />}
      </Card>

      <Card>
        <CardHeader title="Catalogue" action={<Link label="Open" onPress={() => tab('/catalogue')} />} />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Count icon={Package} label="Products" value={d.productCount} onPress={() => tab('/catalogue?view=products')} />
          <Count icon={Wrench} label="Services" value={d.serviceCount} onPress={() => tab('/catalogue?view=services')} />
          <Count icon={Images} label="Photos" value={d.galleryCount} onPress={() => tab('/catalogue?view=gallery')} />
        </View>
      </Card>

      <Card>
        <CardHeader title="Active offers" action={<Link label="Manage" onPress={() => tab('/catalogue?view=offers')} />} />
        {d.activeOffers.length === 0 ? (
          <Text variant="small">No live offers right now.</Text>
        ) : (
          d.activeOffers.map((o, i, list) => (
            <View key={o.id} style={[styles.offer, i < list.length - 1 && styles.line]}>
              <IconTile icon={Tag} gold size={38} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text variant="label" size={15} numberOfLines={1}>
                  {o.title}
                </Text>
                <Text variant="caption" numberOfLines={1}>
                  {[offerValue(o), o.endDate ? `Ends ${formatDate(o.endDate)}` : 'No end date'].filter(Boolean).join(' · ')}
                </Text>
              </View>
              <Badge tone={OFFER_STATES[o.state].tone}>{OFFER_STATES[o.state].label}</Badge>
            </View>
          ))
        )}
      </Card>

      {a.topProducts.length > 0 && (
        <Card>
          <CardHeader title="Top viewed products" subtitle={`Last ${a.days} days`} />
          <TopProducts items={a.topProducts.slice(0, 5)} />
        </Card>
      )}

      {d.recentActivity.length > 0 && (
        <Card>
          <CardHeader title="Recent activity" icon={Inbox} />
          <View style={{ gap: 14 }}>
            {d.recentActivity.map((item, i) => (
              <View key={`${item.kind}-${item.occurredAt}-${i}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <IconTile icon={activityIcon(item.kind)} gold={isKeyActivity(item.kind)} size={36} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text variant="label">{item.title}</Text>
                  {item.detail ? (
                    <Text variant="caption" numberOfLines={1}>
                      {item.detail}
                    </Text>
                  ) : null}
                </View>
                <Text variant="caption">{relativeTime(item.occurredAt)}</Text>
              </View>
            ))}
          </View>
        </Card>
      )}
    </>
  )
}

const Link = ({ label, onPress }: { label: string; onPress: () => void }): ReactNode => (
  <Button size="sm" variant="ghost" iconRight={ChevronRight} onPress={onPress}>
    {label}
  </Button>
)

function Count({ icon: Icon, label, value, onPress }: { icon: LucideIcon; label: string; value: number; onPress: () => void }) {
  return (
    <Press onPress={onPress} accessibilityLabel={`${label}: ${value}`} style={styles.count}>
      <Icon size={18} color={colors.purple} />
      <Text variant="h2" weight="bold">
        {formatCount(value)}
      </Text>
      <Text variant="caption">{label}</Text>
    </Press>
  )
}

const styles = StyleSheet.create({
  head: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 11 },
  logo: { width: 42, height: 42, borderRadius: 12, borderWidth: 1, borderColor: colors.border },
  quick: { flex: 1, alignItems: 'center', gap: 7, paddingHorizontal: 2 },
  quickIcon: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border },
  enquiry: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11 },
  offer: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  line: { borderBottomWidth: 1, borderBottomColor: colors.border },
  count: { flex: 1, alignItems: 'center', gap: 3, paddingVertical: 14, borderRadius: radius.md, backgroundColor: colors.mist, borderWidth: 1, borderColor: colors.border },
})
