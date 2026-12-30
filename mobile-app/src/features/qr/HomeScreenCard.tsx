import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Feedback'
import { Check, ImageDown, Smartphone } from '@/components/ui/icons'
import { Text } from '@/components/ui/Text'
import { named } from '@/lib/files'
import { BrandedQrTile } from '@/qr/BrandedQr'
import { useCapture } from '@/qr/useCapture'
import { colors } from '@/theme'
import { useHomeWidget } from './useHomeWidget'
import { usePictures } from './usePictures'

/** Keeps a QR code on the phone's home screen: as a widget with one tap, or as a picture where that isn't possible. */
export function HomeScreenCard({ url, name, page, fileName, children }: { url: string; name?: string; page: string; fileName: string; children?: ReactNode }) {
  const { run, keep, state } = usePictures()
  const widget = useHomeWidget({ url, name, page })
  const tile = useCapture(1080, (w) => <BrandedQrTile url={url} width={w} name={name} />)
  const save = () => void run('tile', async () => keep(named(await tile.capture(), fileName), fileName))
  return (
    <Card style={{ gap: 14 }}>
      <CardHeader title="Your code on the home screen" subtitle="Ready to be scanned without opening anything." />
      <View style={{ alignItems: 'center' }}>
        <View style={styles.tile}>
          <BrandedQrTile url={url} width={148} name={name} />
        </View>
      </View>
      {widget.available ? (
        <>
          {widget.here ? (
            <Badge tone="green" icon={Check} style={{ alignSelf: 'center' }}>
              It’s on your home screen
            </Badge>
          ) : (
            <Button icon={Smartphone} loading={widget.busy} onPress={widget.add}>
              Add to home screen
            </Button>
          )}
          <Button variant="ghost" size="sm" icon={ImageDown} {...state('tile')} onPress={save}>
            Save it as a picture
          </Button>
        </>
      ) : (
        <>
          <Step n={1}>Save the picture to your photos.</Step>
          <Step n={2}>Hold down an empty spot on your home screen, then choose Widgets.</Step>
          <Step n={3}>Pick a Photo or Gallery widget and select the picture.</Step>
          <Button icon={ImageDown} {...state('tile')} onPress={save}>
            Save the picture
          </Button>
        </>
      )}
      {children}
      {tile.stage}
      {widget.stage}
    </Card>
  )
}

export const Step = ({ n, children }: { n: number; children: string }) => (
  <View style={styles.line}>
    <View style={styles.number}>
      <Text variant="caption" weight="bold" color={colors.purple}>
        {n}
      </Text>
    </View>
    <Text variant="small" color={colors.text} style={{ flex: 1 }}>
      {children}
    </Text>
  </View>
)

const styles = StyleSheet.create({
  tile: { padding: 12, borderRadius: 26, backgroundColor: colors.lavender },
  line: { flexDirection: 'row', alignItems: 'flex-start', gap: 11 },
  number: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.lavender, marginTop: -2 },
})
