import { StyleSheet } from 'react-native'
import { StatusBar } from 'expo-status-bar'
import { useIsFocused } from 'expo-router'
import { FadeIn } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { gradients } from '@/theme'
import { MotionView } from './MotionView'
import { useInFront } from './Portal'

/**
 * Colour of the phone's clock and battery while this page is in front (dark unless a page says otherwise).
 * Pages underneath stay mounted, so they must not decide it for the page opened on top of them.
 */
export function PageClock({ style }: { style: 'light' | 'dark' }) {
  const page = useIsFocused()
  const sheet = useInFront()
  return page && sheet ? <StatusBar style={style} /> : null
}

/** Keeps a white clock and battery readable once a page has scrolled away from its purple top. */
export function ClockStrip({ show }: { show: boolean }) {
  const { top } = useSafeAreaInsets()
  return show ? <MotionView entering={FadeIn.duration(150)} style={[styles.strip, { height: top }]} pointerEvents="none" /> : null
}

const styles = StyleSheet.create({
  strip: { position: 'absolute', left: 0, right: 0, top: 0, backgroundColor: gradients.night[0] },
})
