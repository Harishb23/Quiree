import { router, Tabs } from 'expo-router'
import { businessEngagementApi } from '@/api/businessApi'
import { TabBar } from '@/components/TabBar'
import { House, Inbox, Menu, Package, QrCode } from '@/components/ui/icons'
import { useBusiness } from '@/context/BusinessContext'
import { useAsync } from '@/hooks/useAsync'
import { useAutoRefresh } from '@/hooks/useAutoRefresh'

const ICONS = { index: House, catalogue: Package, qr: QrCode, enquiries: Inbox, more: Menu }

export default function BusinessTabs() {
  const { business, can } = useBusiness()
  const allowed = can('Manager')
  const count = () => (allowed ? businessEngagementApi.enquiries(business.id, { status: 'New', pageSize: 1 }).then((r) => r.total) : Promise.resolve(0))
  const fresh = useAsync(count, [business.id, allowed])
  useAutoRefresh(count, fresh.setData, { intervalMs: 60_000, enabled: allowed })
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <TabBar {...props} icons={ICONS} raised="qr" onHold={() => router.push(`/shop-qr/${business.id}` as never)} badges={{ enquiries: fresh.data }} />}>
      <Tabs.Screen name="index" options={{ title: 'Overview' }} />
      <Tabs.Screen name="catalogue" options={{ title: 'Catalogue' }} />
      <Tabs.Screen name="qr" options={{ title: 'QR code' }} />
      <Tabs.Screen name="enquiries" options={{ title: 'Enquiries' }} />
      <Tabs.Screen name="more" options={{ title: 'More' }} />
    </Tabs>
  )
}
