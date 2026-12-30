import { useWindowDimensions, View } from 'react-native'
import { router } from 'expo-router'
import { businessApi } from '@/api/businessApi'
import { Button } from '@/components/ui/Button'
import { Card, ListRow } from '@/components/ui/Card'
import { Confetti } from '@/components/ui/Confetti'
import { ErrorState, Loader } from '@/components/ui/Feedback'
import { ExternalLink, House, Package, Printer } from '@/components/ui/icons'
import { Screen } from '@/components/ui/Screen'
import { useBusiness } from '@/context/BusinessContext'
import { useUi } from '@/context/UiContext'
import { ReadyCode } from '@/features/maker/ReadyCode'
import { HomeWidgetRow } from '@/features/qr/HomeWidgetRow'
import { useAsync } from '@/hooks/useAsync'
import { shareLink } from '@/lib/share'

/** Right after a page went online: the code that opens it, and what makes sense next. */
export function ShopOnlineScreen() {
  const ui = useUi()
  const { business, base } = useBusiness()
  const { height } = useWindowDimensions()
  const { data: qr, error, reload } = useAsync(() => businessApi.qr(business.id), [business.id], `business-qr-${business.id}`)
  const tab = (path: string) => router.dismissTo(`${base}${path}` as never)
  return (
    <View style={{ flex: 1 }}>
      <Screen
        title={business.name}
        back={base}
        footer={
          <Button icon={House} style={{ flex: 1 }} onPress={() => tab('')}>
            Go to overview
          </Button>
        }
      >
        {qr ? (
          <ReadyCode
            title="Your page is online!"
            text="Put this code on your counter, door or packaging. Customers scan it with their phone’s camera, and your page opens."
            url={qr.qrUrl}
            name={business.name}
            share="Share my page"
            onShow={() => router.push(`/shop-qr/${business.id}` as never)}
            onShare={() => void shareLink(qr.publicUrl, business.name).then((r) => r === 'copied' && ui.toast.success('Link copied.'))}
          />
        ) : error ? (
          <ErrorState message={error} onRetry={() => void reload()} />
        ) : (
          <Loader label="Loading your QR code…" />
        )}
        <Card list>
          <ListRow icon={ExternalLink} title="Open my page" subtitle="Exactly what customers see" onPress={() => router.push(`/business/${business.slug}?from=app` as never)} />
          <ListRow icon={Package} title="Add products or services" subtitle="With photos and prices" onPress={() => tab('/catalogue?view=products')} />
          {qr && <HomeWidgetRow url={qr.qrUrl} name={business.name} page={`shop-qr/${business.id}`} />}
          <ListRow icon={Printer} title="Print or save the code" onPress={() => tab('/qr')} last />
        </Card>
      </Screen>
      {qr && <Confetti top={height * 0.34} />}
    </View>
  )
}
