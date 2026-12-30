import { useState, type ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { FadeInDown } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Card } from '@/components/ui/Card'
import { FormScroll } from '@/components/ui/FormScroll'
import { ArrowLeft } from '@/components/ui/icons'
import { IconButton } from '@/components/ui/Button'
import { Logo } from '@/components/ui/Logo'
import { MotionView } from '@/components/ui/MotionView'
import { ClockStrip, PageClock } from '@/components/ui/PageClock'
import { goBack } from '@/components/ui/Screen'
import { Text } from '@/components/ui/Text'
import { colors, GUTTER, gradients, shadow } from '@/theme'

/** Brand banner with the form card overlapping it; used by every sign-in screen. */
export function AuthShell({ title, subtitle, children, below, back = true }: { title: string; subtitle: string; children: ReactNode; below?: ReactNode; /** Off where there is nothing to go back to. */ back?: boolean }) {
  const insets = useSafeAreaInsets()
  const [scrolled, setScrolled] = useState(false)
  return (
    <View style={{ flex: 1, backgroundColor: colors.mist }}>
      <PageClock style="light" />
      <FormScroll onScroll={(e) => setScrolled(e.nativeEvent.contentOffset.y > 6)} contentStyle={{ paddingTop: 0, paddingHorizontal: 0, maxWidth: undefined }}>
        <LinearGradient colors={gradients.night} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.banner, { paddingTop: insets.top + 14 }]}>
          <View style={styles.ring} />
          <View style={[styles.ring, styles.ringGold]} />
          <View style={styles.inner}>
            <View style={styles.top}>
              {back ? <IconButton icon={ArrowLeft} label="Back" color={colors.white} style={{ backgroundColor: 'rgba(255,255,255,0.14)' }} onPress={() => goBack('/')} /> : <View style={{ width: 40, height: 40 }} />}
              <Logo size={30} color={colors.white} />
              <View style={{ width: 40 }} />
            </View>
            <Text variant="display" color={colors.white} style={{ marginTop: 26 }}>
              {title}
            </Text>
            <Text color="#dccff0" style={{ marginTop: 6 }}>
              {subtitle}
            </Text>
          </View>
        </LinearGradient>
        <MotionView entering={FadeInDown.duration(420)} style={styles.body}>
          <Card style={{ gap: 16, padding: 20, ...shadow.md }}>{children}</Card>
          {below}
        </MotionView>
      </FormScroll>
      <ClockStrip show={scrolled} />
    </View>
  )
}

const styles = StyleSheet.create({
  banner: { paddingHorizontal: GUTTER, paddingBottom: 78, borderBottomLeftRadius: 34, borderBottomRightRadius: 34, overflow: 'hidden' },
  inner: { width: '100%', maxWidth: 520, alignSelf: 'center' },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  body: { marginTop: -58, paddingHorizontal: GUTTER, width: '100%', maxWidth: 520 + GUTTER * 2, alignSelf: 'center', gap: 18 },
  ring: { position: 'absolute', width: 300, height: 300, borderRadius: 150, borderWidth: 44, borderColor: 'rgba(255,255,255,0.05)', right: -110, top: -70 },
  ringGold: { width: 150, height: 150, borderWidth: 2, borderColor: 'rgba(212,169,79,0.35)', right: 40, top: 96 },
})
