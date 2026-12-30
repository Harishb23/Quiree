import type { ReactNode } from 'react'
import { ScrollView, useWindowDimensions, View } from 'react-native'
import { useKeepAwake } from 'expo-keep-awake'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { IconButton } from '@/components/ui/Button'
import { ArrowLeft } from '@/components/ui/icons'
import { Text } from '@/components/ui/Text'
import { useBrightScreen } from '@/hooks/useBrightScreen'
import { BrandedQrCard } from '@/qr/BrandedQr'
import { colors, GUTTER } from '@/theme'

/** Full-screen code to hold up for someone to scan. Keeps the screen on and bright meanwhile. */
export function QrStage({ url, name, title, subtitle, onBack, children }: { url: string; name?: string; title: string; subtitle?: string | null; onBack: () => void; children?: ReactNode }) {
  useKeepAwake()
  useBrightScreen()
  const insets = useSafeAreaInsets()
  const { width } = useWindowDimensions()
  return (
    <View style={{ flex: 1, backgroundColor: colors.mist, backgroundImage: `linear-gradient(180deg, ${colors.lavender} 0%, ${colors.white} 70%)` }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: 18, padding: GUTTER, paddingTop: insets.top + 60, paddingBottom: insets.bottom + 24 }}>
        <BrandedQrCard url={url} name={name} width={Math.min(width - GUTTER * 2, 400)} />
        <View style={{ gap: 4 }}>
          <Text variant="h1" align="center">
            {title}
          </Text>
          {subtitle ? (
            <Text variant="small" align="center">
              {subtitle}
            </Text>
          ) : null}
        </View>
        <View style={{ alignSelf: 'stretch', maxWidth: 400, width: '100%', marginHorizontal: 'auto', gap: 10 }}>{children}</View>
      </ScrollView>
      <IconButton icon={ArrowLeft} label="Back" tone="outline" onPress={onBack} style={{ position: 'absolute', left: GUTTER, top: insets.top + 8 }} />
    </View>
  )
}
