import { StyleSheet, useWindowDimensions, View } from 'react-native'
import { router } from 'expo-router'
import { FadeInDown } from 'react-native-reanimated'
import { businessApi } from '@/api/businessApi'
import { StatTile } from '@/components/charts/StatTile'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader, ListRow } from '@/components/ui/Card'
import { ToggleRow } from '@/components/ui/Controls'
import { CopyLink } from '@/components/ui/CopyLink'
import { Alert, Badge, ErrorState, Loader } from '@/components/ui/Feedback'
import { Download, ExternalLink, FileCode, ImageDown, Megaphone, Printer, QrCode, RefreshCw, Rocket, ScanLine, Share2, Smartphone } from '@/components/ui/icons'
import { MotionView } from '@/components/ui/MotionView'
import { Press } from '@/components/ui/Press'
import { Screen } from '@/components/ui/Screen'
import { Text } from '@/components/ui/Text'
import { useBusiness } from '@/context/BusinessContext'
import { useUi } from '@/context/UiContext'
import { HomeScreenCard } from '@/features/qr/HomeScreenCard'
import { usePictures } from '@/features/qr/usePictures'
import { useGoOnline } from '@/features/business/useGoOnline'
import { useAsync, useReloadOnFocus } from '@/hooks/useAsync'
import { download, named, printImage, shareFile } from '@/lib/files'
import { formatDate, groupDigits } from '@/lib/format'
import { shareLink } from '@/lib/share'
import { BrandedQrCard } from '@/qr/BrandedQr'
import { useCapture } from '@/qr/useCapture'
import type { BusinessQr } from '@/types/business'

/** The shop's main code: show, save, share, print, scan numbers and the on/off switch. */
export function BusinessQrScreen() {
  const { business } = useBusiness()
  const { data, error, reload, setData } = useAsync(() => businessApi.qr(business.id), [business.id], `business-qr-${business.id}`)
  useReloadOnFocus(reload)
  return (
    <Screen inTabs title="QR code" subtitle={`Opens the page of ${business.name}`} onRefresh={reload}>
      {data ? <Content qr={data} onChange={setData} /> : error ? <ErrorState message={error} onRetry={() => void reload()} /> : <Loader label="Loading QR code…" />}
    </Screen>
  )
}

function Content({ qr, onChange }: { qr: BusinessQr; onChange: (qr: BusinessQr) => void }) {
  const { business, can, base } = useBusiness()
  const ui = useUi()
  const { width } = useWindowDimensions()
  const showCode = () => router.push(`/shop-qr/${business.id}` as never)
  const { busy, run, keep, give, state } = usePictures()
  const online = useGoOnline()
  const card = useCapture(1200, (w) => <BrandedQrCard url={qr.qrUrl} width={w} name={business.name} />)
  const canManage = can('Manager')
  const file = business.slug
  const cardFile = async () => named(await card.capture(), `${file}-qr-card.png`)
  const share = () => void shareLink(qr.publicUrl, business.name).then((r) => r === 'copied' && ui.toast.success('Link copied.'))

  async function setEnabled(enabled: boolean) {
    if (!enabled && !(await ui.confirm({ title: 'Turn off this QR code?', message: 'Customers scanning your printed code will see a “turned off” message until you turn it back on.', confirmLabel: 'Turn off', danger: true }))) return
    await run('enabled', async () => {
      onChange(await businessApi.setQrEnabled(business.id, enabled))
      ui.toast.success(enabled ? 'QR code turned on.' : 'QR code turned off. Scans now show a “turned off” message.')
    })
  }

  async function regenerate() {
    const ok = await ui.confirm({
      title: 'Regenerate QR code?',
      message: 'Every printed copy of your current QR code will stop working. Only do this if the code was misused or you are reprinting all your materials.',
      confirmLabel: 'Regenerate',
      danger: true,
    })
    if (!ok) return
    await run('regenerate', async () => {
      onChange(await businessApi.regenerateQr(business.id))
      ui.toast.success('New QR code created. Download and reprint it — the old code no longer works.')
    })
  }

  return (
    <>
      {!qr.isPublished && (
        <Alert
          tone="info"
          action={
            canManage && (
              <Button size="sm" variant="secondary" icon={Rocket} loading={online.busy} onPress={online.goOnline}>
                Put my page online
              </Button>
            )
          }
        >
          Your page isn’t online yet. Until then, people who scan this code can’t open it.
        </Alert>
      )}
      {!qr.enabled && <Alert tone="error">This QR code is turned off. Customers who scan it see a “turned off” message.</Alert>}

      <MotionView entering={FadeInDown.duration(420)}>
        <Card style={{ gap: 16 }}>
          <View style={{ alignItems: 'center', gap: 14 }}>
            <Press onPress={showCode} accessibilityLabel="Show the QR code full screen" scaleTo={0.98} style={!qr.enabled && { opacity: 0.35 }}>
              <BrandedQrCard url={qr.qrUrl} name={business.name} width={Math.min(296, width - 92)} />
            </Press>
            <Badge tone={qr.enabled && qr.isPublished ? 'green' : 'gray'} style={{ alignSelf: 'center' }}>{!qr.enabled ? 'Turned off' : qr.isPublished ? 'Works' : 'Waiting for your page'}</Badge>
          </View>
          <CopyLink url={qr.qrUrl} message="QR link copied." label="Copy QR link" />
          <Button icon={Smartphone} onPress={showCode}>
            Show full screen
          </Button>
          <View style={styles.pair}>
            <Button variant="secondary" icon={ImageDown} style={styles.half} {...state('card')} onPress={() => void run('card', async () => keep(await cardFile(), `${file}-qr-card.png`))}>
              Save picture
            </Button>
            <Button variant="secondary" icon={Share2} style={styles.half} {...state('share')} onPress={() => void run('share', async () => shareFile(await cardFile(), `${file}-qr-card.png`))}>
              Share picture
            </Button>
          </View>
          <Button variant="outline" icon={Printer} {...state('print')} onPress={() => void run('print', async () => printImage(await cardFile(), qr.publicUrl))}>
            Print
          </Button>
        </Card>
      </MotionView>

      <View style={styles.pair}>
        <View style={styles.half}>
          <StatTile icon={ScanLine} label="Total scans" value={groupDigits(qr.totalScans)} />
        </View>
        <View style={styles.half}>
          <StatTile icon={QrCode} gold label="Scans · last 30 days" value={groupDigits(qr.scansLast30Days)} />
        </View>
      </View>

      <Card list>
        <ListRow icon={Megaphone} gold title="QR campaigns" subtitle="Extra codes for tables, packaging and posters" onPress={() => router.push(`${base}/campaigns` as never)} />
        <ListRow
          icon={Download}
          title="Plain QR code (PNG)"
          subtitle="For documents and designs"
          right={busy === 'png' ? <Text variant="caption">Saving…</Text> : undefined}
          onPress={() => void run('png', async () => keep(await download(businessApi.qrPng(business.id, 1200), `${file}-qr.png`), `${file}-qr.png`))}
        />
        <ListRow
          icon={FileCode}
          title="Vector file (SVG)"
          subtitle="Any size, for print shops"
          right={busy === 'svg' ? <Text variant="caption">Opening…</Text> : undefined}
          onPress={() => void run('svg', async () => give(await download(businessApi.qrSvg(business.id), `${file}-qr.svg`), `${file}-qr.svg`))}
          last
        />
      </Card>

      <Card style={{ gap: 12 }}>
        <CardHeader title="Link to your page" subtitle="The same page your QR code opens." />
        <CopyLink url={qr.publicUrl} message="Link copied." label="Copy the link to your page" />
        <View style={styles.pair}>
          <Button variant="secondary" icon={Share2} style={styles.half} onPress={share}>
            Share link
          </Button>
          {qr.isPublished && (
            <Button variant="secondary" icon={ExternalLink} style={styles.half} onPress={() => router.push(`/business/${business.slug}?from=app` as never)}>
              Open
            </Button>
          )}
        </View>
      </Card>

      <Card style={{ gap: 10 }}>
        <CardHeader title="QR settings" subtitle={canManage ? undefined : 'Only owners and managers can change these.'} />
        <ToggleRow title="QR code active" text="Turn it off and scans no longer open your page, for example while new codes are printed." checked={qr.enabled} disabled={!canManage || !!busy} onChange={(v) => void setEnabled(v)} last={false} />
        <Text variant="label" size={15}>
          Regenerate QR code
        </Text>
        <Text variant="small">Created {formatDate(qr.generatedAt)}. A new code replaces this one; printed copies stop working.</Text>
        <Button variant="outline" icon={RefreshCw} disabled={!canManage || !!busy} loading={busy === 'regenerate'} onPress={() => void regenerate()}>
          Regenerate
        </Button>
        <Text variant="caption">Your QR code keeps working when you change your link. It never has to be printed again.</Text>
      </Card>

      <HomeScreenCard url={qr.qrUrl} name={business.name} page={`shop-qr/${business.id}`} fileName={`${file}-qr-widget.png`} />
      {card.stage}
    </>
  )
}

const styles = StyleSheet.create({
  pair: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
})
