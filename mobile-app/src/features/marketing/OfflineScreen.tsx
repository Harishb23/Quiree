import { ScrollView, useWindowDimensions, View } from 'react-native'
import { useKeepAwake } from 'expo-keep-awake'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Button } from '@/components/ui/Button'
import { IconTile } from '@/components/ui/Card'
import { RefreshCw, WifiOff } from '@/components/ui/icons'
import { Text } from '@/components/ui/Text'
import { useAuth } from '@/context/AuthContext'
import { useBrightScreen } from '@/hooks/useBrightScreen'
import { useSavedQr } from '@/lib/savedQr'
import { BrandedQrCard } from '@/qr/BrandedQr'
import { colors, GUTTER } from '@/theme'

/** No connection at start-up: the owner's QR code is kept on the phone, so it can still be scanned. */
export function OfflineScreen() {
  useKeepAwake()
  useBrightScreen()
  const { retry } = useAuth()
  const insets = useSafeAreaInsets()
  const { width } = useWindowDimensions()
  const qr = useSavedQr()
  return (
    <ScrollView style={{ backgroundColor: colors.mist }} contentContainerStyle={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: GUTTER, paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }}>
      {qr ? <BrandedQrCard url={qr.url} width={Math.min(width - GUTTER * 2, 380)} /> : <IconTile icon={WifiOff} size={72} />}
      <View style={{ gap: 5 }}>
        <Text variant="h1" align="center">
          {qr ? qr.name : 'You’re offline'}
        </Text>
        <Text variant="small" align="center" style={{ maxWidth: 320 }}>
          {qr ? 'You’re offline, but your QR code still works for anyone who scans it.' : 'Quiree couldn’t be reached. Check your internet connection and try again.'}
        </Text>
      </View>
      <Button icon={RefreshCw} onPress={() => void retry()}>
        Try again
      </Button>
    </ScrollView>
  )
}
