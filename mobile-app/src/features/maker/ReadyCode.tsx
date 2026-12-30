import { StyleSheet, useWindowDimensions, View } from 'react-native'
import { FadeInDown, ZoomIn } from 'react-native-reanimated'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Check, Maximize2, Share2 } from '@/components/ui/icons'
import { MotionView } from '@/components/ui/MotionView'
import { Press } from '@/components/ui/Press'
import { Text } from '@/components/ui/Text'
import { BrandedQrCard } from '@/qr/BrandedQr'
import { colors } from '@/theme'

/** "Done!" with the code that opens what was just made, ready to be shown or shared. */
export function ReadyCode({ title, text, url, name, share, onShow, onShare }: { title: string; text: string; url: string; name?: string; share: string; onShow: () => void; onShare: () => void }) {
  const { width } = useWindowDimensions()
  return (
    <>
      <View style={{ alignItems: 'center', gap: 10, paddingTop: 6 }}>
        <MotionView entering={ZoomIn.springify().damping(12)} style={styles.done}>
          <Check size={32} color={colors.white} strokeWidth={3.2} />
        </MotionView>
        <Text variant="display" size={28} align="center">
          {title}
        </Text>
        <Text variant="small" align="center" style={{ maxWidth: 330 }}>
          {text}
        </Text>
      </View>
      <MotionView entering={FadeInDown.delay(180).duration(420)}>
        <Card style={{ gap: 14, alignItems: 'center' }}>
          <Press onPress={onShow} accessibilityLabel="Show your QR code full screen" scaleTo={0.98}>
            <BrandedQrCard url={url} name={name} width={Math.min(250, width - 92)} />
          </Press>
          <View style={{ flexDirection: 'row', gap: 10, alignSelf: 'stretch' }}>
            <Button variant="secondary" icon={Maximize2} style={{ flex: 1 }} onPress={onShow}>
              Full screen
            </Button>
            <Button variant="premium" icon={Share2} style={{ flex: 1 }} onPress={onShare}>
              {share}
            </Button>
          </View>
        </Card>
      </MotionView>
    </>
  )
}

const styles = StyleSheet.create({
  done: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.success, boxShadow: '0 0 0 8px rgba(30, 142, 90, 0.14)', marginVertical: 8 },
})
