import { View } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Button } from '@/components/ui/Button'
import { CloudOff, ExternalLink, ImageDown, RefreshCw, Share2, Smartphone, UserX } from '@/components/ui/icons'
import { goBack } from '@/components/ui/Screen'
import { useUi } from '@/context/UiContext'
import { PublicLoading, PublicMessage } from '@/features/public/Unavailable'
import { usePublicProfile } from '@/features/public/usePublicProfile'
import { QrStage } from '@/features/qr/QrStage'
import { useHomeWidget } from '@/features/qr/useHomeWidget'
import { usePictures } from '@/features/qr/usePictures'
import { named } from '@/lib/files'
import { useSavedQr } from '@/lib/savedQr'
import { shareLink } from '@/lib/share'
import { BrandedQrTile } from '@/qr/BrandedQr'
import { useCapture } from '@/qr/useCapture'

/** "My QR": a full-screen code to hold up for someone to scan. */
export default function MyQrScreen() {
  const { slug = '' } = useLocalSearchParams<{ slug: string }>()
  const { data, error, reload } = usePublicProfile(slug)
  // The owner's own code is on this phone: it appears at once and works without internet.
  const own = useSavedQr(slug)
  if (own && !data) return <Stage url={own.url} slug={own.slug} name={own.name} mine />
  if (error)
    return (
      <PublicMessage
        icon={CloudOff}
        title="Couldn’t open this QR"
        text={error}
        action={
          <Button icon={RefreshCw} onPress={() => void reload()}>
            Try again
          </Button>
        }
      />
    )
  if (!data) return <PublicLoading label="Loading QR…" />
  if (!data.profile) return <PublicMessage icon={UserX} title="QR not available" text="This profile doesn’t exist or is private." />
  const { permanentUrl, fullName, modes, defaultModeId } = data.profile
  return <Stage url={permanentUrl} slug={data.profile.slug} name={fullName} mine={!!own} role={(modes.find((m) => m.id === defaultModeId) ?? modes[0])?.designation} />
}

function Stage({ url, slug, name, role, mine }: { url: string; slug: string; name: string; role?: string | null; mine: boolean }) {
  const ui = useUi()
  const { run, keep, state } = usePictures()
  const tile = useCapture(1080, (w) => <BrandedQrTile url={url} width={w} />)
  const widget = useHomeWidget(mine ? { url, page: `q/${slug}` } : null)
  const file = `${slug}-qr-widget.png`
  return (
    <QrStage url={url} title={name} subtitle={role} onBack={() => goBack('/')}>
      {widget.available && !widget.here ? (
        <Button full icon={Smartphone} loading={widget.busy} onPress={widget.add}>
          Add to home screen
        </Button>
      ) : (
        <Button full icon={ImageDown} {...state('tile')} onPress={() => void run('tile', async () => keep(named(await tile.capture(), file), file))}>
          Save as picture
        </Button>
      )}
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button variant="secondary" icon={Share2} style={{ flex: 1 }} onPress={() => void shareLink(url, name).then((r) => r === 'copied' && ui.toast.success('Profile link copied to clipboard.'))}>
          Share
        </Button>
        <Button variant="secondary" icon={ExternalLink} style={{ flex: 1 }} onPress={() => router.push(`/p/${slug}?from=app`)}>
          Open profile
        </Button>
      </View>
      {tile.stage}
      {widget.stage}
    </QrStage>
  )
}
