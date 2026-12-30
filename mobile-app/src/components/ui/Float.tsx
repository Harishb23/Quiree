import { useEffect, type ReactNode } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated'

/** Slow up-and-down drift for decorative artwork; stands still when the phone asks for less motion. */
export function Float({ children, distance = 8, duration = 2600, delay = 0, style }: { children: ReactNode; distance?: number; duration?: number; delay?: number; style?: StyleProp<ViewStyle> }) {
  const still = useReducedMotion()
  const t = useSharedValue(0)
  useEffect(() => {
    if (still) return
    t.set(withDelay(delay, withRepeat(withTiming(1, { duration, easing: Easing.inOut(Easing.sin) }), -1, true)))
  }, [still, t, delay, duration])
  const drift = useAnimatedStyle(() => ({ transform: [{ translateY: -distance * t.value }] }))
  return (
    <Animated.View style={style}>
      <Animated.View style={drift}>{children}</Animated.View>
    </Animated.View>
  )
}
