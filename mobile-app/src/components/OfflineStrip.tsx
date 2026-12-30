import { StyleSheet } from 'react-native'
import { FadeIn } from 'react-native-reanimated'
import { useOnline } from '@/lib/connection'
import { colors } from '@/theme'
import { WifiOff } from './ui/icons'
import { MotionView } from './ui/MotionView'
import { Text } from './ui/Text'

const INK = '#7f4d08'

/** Thin line under the page header while the server can't be reached. */
export function OfflineStrip() {
  if (useOnline()) return null
  return (
    <MotionView entering={FadeIn.duration(220)} style={styles.strip} accessibilityLiveRegion="polite">
      <WifiOff size={14} color={INK} />
      <Text variant="caption" weight="medium" color={INK} style={{ flexShrink: 1 }}>
        No internet right now. We’ll carry on as soon as it’s back.
      </Text>
    </MotionView>
  )
}

const styles = StyleSheet.create({
  strip: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 30, paddingHorizontal: 14, paddingVertical: 5, backgroundColor: colors.warningBg, borderBottomWidth: 1, borderBottomColor: colors.warningBorder },
})
