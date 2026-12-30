import { StyleSheet, useWindowDimensions, View } from 'react-native'
import { router } from 'expo-router'
import { FadeInDown } from 'react-native-reanimated'
import { qrApi } from '@/api/endpoints'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader, ListRow } from '@/components/ui/Card'
import { CopyLink } from '@/components/ui/CopyLink'
import { Alert, Badge, Loader } from '@/components/ui/Feedback'
import { CircleCheck, Download, ExternalLink, FileCode, ImageDown, MessageCircle, Printer, Share2, ShieldCheck, Smartphone } from '@/components/ui/icons'
import { MotionView } from '@/components/ui/MotionView'
import { Press } from '@/components/ui/Press'
import { Screen } from '@/components/ui/Screen'
import { Text } from '@/components/ui/Text'
import { config } from '@/config'
import { useAuth } from '@/context/AuthContext'
import { useUi } from '@/context/UiContext'
import { useAsync, useReloadOnFocus } from '@/hooks/useAsync'
import { useSubscription } from '@/hooks/useSubscription'
import { download, named, printImage, shareFile } from '@/lib/files'
import { formatDate } from '@/lib/format'
import { openUrl, shareLink } from '@/lib/share'
import { BrandedQrCard } from '@/qr/BrandedQr'
import { useCapture } from '@/qr/useCapture'
import { colors } from '@/theme'
import type { QrCodeInfo } from '@/types/api'
import { HomeScreenCard, Step } from './HomeScreenCard'
import { PremiumQrDesigner } from './PremiumQrDesigner'
import { usePictures } from './usePictures'

const NEVER_CHANGES = ['You make a new card or change one', 'You update your photo, phone number or links', 'You pick another design or plan', 'You choose which card comes first']
const EXPERIENCE = [
  'They scan the code with their phone’s camera. No app, no login.',
  'Your card opens right away. If you have several, they can switch between them.',
  'With one tap they call you, save your contact or pass your card on.',
]

export function QrScreen() {
  const { user } = useAuth()
  const { width } = useWindowDimensions()
  const { data, error, reload } = useAsync(() => qrApi.info(), [], 'qr')
  useReloadOnFocus(reload)
  return (
    <Screen inTabs title="My QR code" subtitle="Print it, share it — it always opens your profile" onRefresh={reload}>
      {data ? (
        <Content qr={data} />
      ) : error ? (
        <>
          <Alert action={<Button size="sm" variant="secondary" onPress={() => void reload()}>Try again</Button>}>{error}</Alert>
          {user && (
            <Card style={{ gap: 16, alignItems: 'center' }}>
              <BrandedQrCard url={user.publicUrl} width={Math.min(296, width - 92)} />
              <Button full icon={Smartphone} onPress={() => router.push(`/q/${user.publicSlug}` as never)}>
                Show full screen
              </Button>
              <Text variant="small" align="center">
                Your code still works for anyone who scans it.
              </Text>
            </Card>
          )}
        </>
      ) : (
        <Loader label="Loading your QR code…" />
      )}
    </Screen>
  )
}

function Content({ qr }: { qr: QrCodeInfo }) {
  const ui = useUi()
  const { user } = useAuth()
  const { entitlements } = useSubscription()
  const { width } = useWindowDimensions()
  const { busy, run, keep, give, state } = usePictures()
  const showCode = () => router.push(`/q/${qr.publicSlug}` as never)
  const card = useCapture(1200, (w) => <BrandedQrCard url={qr.permanentUrl} width={w} />)
  const homeUrl = `${new URL(qr.permanentUrl).origin}/q/${qr.publicSlug}`

  const cardFile = async () => named(await card.capture(), `${qr.publicSlug}-qr-card.png`)

  return (
    <>
      {!qr.isPublic && (
        <Alert tone="info" action={<Button size="sm" variant="secondary" onPress={() => router.push('/personal/settings')}>Open settings</Button>}>
          Your profile is private at the moment. People who scan the code see “profile not found” until you make it public in the settings.
        </Alert>
      )}

      <MotionView entering={FadeInDown.duration(420)}>
        <Card style={{ gap: 16, alignItems: 'stretch' }}>
          <View style={{ alignItems: 'center', gap: 14 }}>
            <Press onPress={showCode} accessibilityLabel="Show my QR code full screen" scaleTo={0.98}>
              <BrandedQrCard url={qr.permanentUrl} width={Math.min(296, width - 92)} />
            </Press>
            <Badge tone="green" icon={ShieldCheck} style={{ alignSelf: 'center' }}>
              Permanent · never changes
            </Badge>
          </View>
          <CopyLink url={qr.permanentUrl} />
          <Button icon={Smartphone} onPress={showCode}>
            Show full screen
          </Button>
          <Text variant="caption" align="center">
            Tip: hold down the round button below to show your code from any page.
          </Text>
          <View style={styles.pair}>
            <Button variant="secondary" icon={ImageDown} style={styles.half} {...state('card')} onPress={() => void run('card', async () => keep(await cardFile(), `${qr.publicSlug}-qr-card.png`))}>
              Save picture
            </Button>
            <Button variant="secondary" icon={Share2} style={styles.half} {...state('share')} onPress={() => void run('share', async () => shareFile(await cardFile(), `${qr.publicSlug}-qr-card.png`))}>
              Share picture
            </Button>
          </View>
          <View style={styles.pair}>
            <Button variant="secondary" icon={MessageCircle} style={styles.half} onPress={() => void openUrl(`https://wa.me/?text=${encodeURIComponent(`My digital profile: ${qr.permanentUrl}`)}`)}>
              WhatsApp
            </Button>
            <Button variant="secondary" icon={Printer} style={styles.half} {...state('print')} onPress={() => void run('print', async () => printImage(await cardFile(), qr.permanentUrl))}>
              Print
            </Button>
          </View>
        </Card>
      </MotionView>

      <Card list>
        <ListRow icon={Download} title="Plain QR code (PNG)" subtitle="For documents and designs" onPress={() => void run('png', async () => keep(await download(qrApi.png(1200), `${qr.publicSlug}-qr.png`), `${qr.publicSlug}-qr.png`))} right={busy === 'png' ? <Text variant="caption">Saving…</Text> : undefined} />
        <ListRow icon={FileCode} title="Vector file (SVG)" subtitle="Any size, for print shops" onPress={() => void run('svg', async () => give(await download(qrApi.svg(), `${qr.publicSlug}-qr.svg`), `${qr.publicSlug}-qr.svg`))} right={busy === 'svg' ? <Text variant="caption">Opening…</Text> : undefined} last />
      </Card>

      <PremiumQrDesigner url={qr.permanentUrl} photoUrl={user?.photoUrl ?? null} slug={qr.publicSlug} entitlements={entitlements} />

      <HomeScreenCard url={qr.permanentUrl} page={`q/${qr.publicSlug}`} fileName={`${qr.publicSlug}-qr-widget.png`}>
        <Text variant="small">Need your code on another phone? This link opens it full screen there, even offline after the first visit.</Text>
        <CopyLink url={homeUrl} message="My QR link copied." label="Copy My QR link" />
        <Button variant="secondary" icon={Share2} onPress={() => void shareLink(homeUrl, 'My QR').then((r) => r === 'copied' && ui.toast.success('My QR link copied.'))}>
          Send to another phone
        </Button>
      </HomeScreenCard>

      <Card style={{ gap: 11 }}>
        <CardHeader title="Your QR code stays the same when…" />
        {NEVER_CHANGES.map((c) => (
          <View key={c} style={styles.line}>
            <CircleCheck size={18} color={colors.success} />
            <Text variant="small" color={colors.text} style={{ flex: 1 }}>
              {c}
            </Text>
          </View>
        ))}
      </Card>

      <Card style={{ gap: 11 }}>
        <CardHeader title="What happens when someone scans it" />
        {EXPERIENCE.map((text, i) => (
          <Step key={text} n={i + 1}>
            {text}
          </Step>
        ))}
      </Card>

      <Card style={{ gap: 12 }}>
        <CardHeader title="QR details" />
        <Detail label="Public username" value={qr.publicSlug} />
        <Detail label="QR reference" value={qr.qrReference} />
        <Detail label="Created" value={formatDate(qr.generatedAt)} />
        <Button variant="secondary" icon={ExternalLink} onPress={() => router.push(`/p/${qr.publicSlug}?from=app` as never)}>
          Open public profile
        </Button>
      </Card>
      <Text variant="caption" align="center">
        Every {config.appName} code opens in the phone’s normal camera.
      </Text>
      {card.stage}
    </>
  )
}

const Detail = ({ label, value }: { label: string; value: string }) => (
  <View style={{ flexDirection: 'row', gap: 14 }}>
    <Text variant="small" style={{ width: 120 }}>
      {label}
    </Text>
    <Text variant="small" color={colors.text} weight="medium" style={{ flex: 1 }} selectable>
      {value}
    </Text>
  </View>
)

const styles = StyleSheet.create({
  pair: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
  line: { flexDirection: 'row', alignItems: 'flex-start', gap: 11 },
})
