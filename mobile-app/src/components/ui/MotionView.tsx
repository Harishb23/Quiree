import type { ComponentProps } from 'react'
import Animated, { useReducedMotion } from 'react-native-reanimated'

/**
 * An Animated.View for `entering`, `exiting` and `layout` animations; use it instead of putting those on Animated.View.
 * When the phone is set to remove animations it leaves them out: Reanimated hides a view before it fades in, and
 * without a running animation the view can stay hidden.
 */
export function MotionView({ entering, exiting, layout, ...rest }: ComponentProps<typeof Animated.View>) {
  const calm = useReducedMotion()
  return <Animated.View {...rest} {...(calm ? null : { entering, exiting, layout })} />
}
