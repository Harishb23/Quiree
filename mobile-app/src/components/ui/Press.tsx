import { createContext, useContext, type ReactNode } from 'react'
import { Pressable, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native'
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated'

const AnimatedPressable = Animated.createAnimatedComponent(Pressable)

/** True inside pictures of a page (template thumbnails), where buttons are only drawn. */
export const StillContext = createContext(false)

export interface PressProps extends Omit<PressableProps, 'style' | 'children'> {
  children?: ReactNode
  style?: StyleProp<ViewStyle>
  /** How far it shrinks while pressed (1 = not at all). */
  scaleTo?: number
}

/** Pressable that gently shrinks under the finger. */
export function Press(props: PressProps) {
  return useContext(StillContext) ? <View style={props.style}>{props.children}</View> : <LivePress {...props} />
}

function LivePress({ children, style, scaleTo = 0.97, disabled, onPressIn, onPressOut, ...rest }: PressProps) {
  const scale = useSharedValue(1)
  const calm = useReducedMotion()
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }))
  const to = (value: number) => {
    if (!calm) scale.set(withSpring(value, { stiffness: 420, damping: 26, mass: 0.6 }))
  }
  return (
    <AnimatedPressable
      accessibilityRole="button"
      {...rest}
      disabled={disabled}
      onPressIn={(e) => {
        to(scaleTo)
        onPressIn?.(e)
      }}
      onPressOut={(e) => {
        to(1)
        onPressOut?.(e)
      }}
      style={[style, animated]}
    >
      {children}
    </AnimatedPressable>
  )
}
