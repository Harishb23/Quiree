import { Redirect, useLocalSearchParams } from 'expo-router'
import { businessApi } from '@/api/businessApi'
import { Button } from '@/components/ui/Button'
import { Alert, ErrorState } from '@/components/ui/Feedback'
import { Share2, Smartphone } from '@/components/ui/icons'
import { goBack } from '@/components/ui/Screen'
import { useAuth } from '@/context/AuthContext'
import { useUi } from '@/context/UiContext'
import { PublicLoading } from '@/features/public/Unavailable'
import { QrStage } from '@/features/qr/QrStage'
import { useHomeWidget } from '@/features/qr/useHomeWidget'
import { useAsync } from '@/hooks/useAsync'
import { shareLink } from '@/lib/share'
import type { BusinessQr } from '@/types/business'

/**
 * A shop's code on the whole screen, for a customer to scan. This phone keeps it: it also opens without internet, and
 * when the sign-in has run out.
 */
export function ShopQrStage() {
  const { businessId: id = '' } = useLocalSearchParams<{ businessId: string }>()
  const { status } = useAuth()
  const signedIn = status === 'authenticated'
  const ask = <T,>(load: () => Promise<T>) => (signedIn ? load() : Promise.reject(new Error('Please sign in first.')))
  const shop = useAsync(() => ask(() => businessApi.get(id)), [id, signedIn], `business-${id}`)
  const code = useAsync(() => ask(() => businessApi.qr(id)), [id, signedIn], `business-qr-${id}`)
  if (shop.data && code.data) return <Stage id={id} name={shop.data.name} qr={code.data} />
  if (!signedIn) return <Redirect href="/" />
  const error = shop.error ?? code.error
  return error ? <ErrorState message={error} onRetry={() => void Promise.all([shop.reload(), code.reload()])} /> : <PublicLoading label="Loading QR…" />
}

function Stage({ id, name, qr }: { id: string; name: string; qr: BusinessQr }) {
  const ui = useUi()
  const widget = useHomeWidget({ url: qr.qrUrl, name, page: `shop-qr/${id}` })
  return (
    <QrStage url={qr.qrUrl} name={name} title={name} subtitle="Scan with your phone’s camera" onBack={() => goBack(`/manage/${id}`)}>
      {!qr.enabled ? (
        <Alert tone="error">This QR code is turned off. Customers who scan it see a “turned off” message.</Alert>
      ) : (
        !qr.isPublished && <Alert tone="info">Your page isn’t online yet, so customers can’t open it with this code.</Alert>
      )}
      {widget.available && !widget.here && (
        <Button full icon={Smartphone} loading={widget.busy} onPress={widget.add}>
          Add to home screen
        </Button>
      )}
      <Button full variant="secondary" icon={Share2} onPress={() => void shareLink(qr.publicUrl, name).then((r) => r === 'copied' && ui.toast.success('Link copied.'))}>
        Share
      </Button>
      {widget.stage}
    </QrStage>
  )
}
