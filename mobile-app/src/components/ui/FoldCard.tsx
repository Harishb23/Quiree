import { useEffect, type ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { FadeInDown, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated'
import { colors } from '@/theme'
import { Card, IconTile } from './Card'
import { ChevronDown, type LucideIcon } from './icons'
import { MotionView } from './MotionView'
import { Press } from './Press'
import { Text } from './Text'

/** Card that opens when its title is tapped, for the parts of a form that can wait. */
export function FoldCard({ icon, title, note, open, onToggle, children }: { icon: LucideIcon; title: string; note?: string; open: boolean; onToggle: () => void; children: ReactNode }) {
  const calm = useReducedMotion()
  const turn = useSharedValue(open ? 1 : 0)
  useEffect(() => {
    turn.set(calm ? (open ? 1 : 0) : withTiming(open ? 1 : 0, { duration: 200 }))
  }, [open, calm, turn])
  const arrow = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get() * 180}deg` }] }))
  return (
    <Card padded={false}>
      <Press onPress={onToggle} accessibilityLabel={note ? `${title}. ${note}` : title} accessibilityState={{ expanded: open }} scaleTo={0.99} style={styles.head}>
        <IconTile icon={icon} size={38} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text variant="h3" weight="bold">
            {title}
          </Text>
          {note ? <Text variant="small">{note}</Text> : null}
        </View>
        <Animated.View style={arrow}>
          <ChevronDown size={20} color={colors.textMuted} />
        </Animated.View>
      </Press>
      {open && (
        <MotionView entering={FadeInDown.duration(240)} style={styles.body}>
          {children}
        </MotionView>
      )}
    </Card>
  )
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 },
  body: { paddingHorizontal: 16, paddingBottom: 16, paddingTop: 2, gap: 14 },
})
