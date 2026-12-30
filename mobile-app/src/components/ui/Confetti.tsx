import { useEffect } from 'react'
import { StyleSheet, useWindowDimensions, View } from 'react-native'
import Animated, { Easing, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated'
import { colors } from '@/theme'

const PAPER = [colors.gold, colors.purple, colors.lavenderStrong, '#e7c578', colors.hover, colors.white]

/** The same scatter every time, without any two pieces flying alike. */
const spread = (i: number, n: number) => {
  const v = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453
  return v - Math.floor(v)
}

/** A handful of brand-coloured paper thrown up from `top`, once. Left out when the phone asks for less motion. */
export function Confetti({ top, pieces = 36 }: { top: number; pieces?: number }) {
  const { width } = useWindowDimensions()
  if (useReducedMotion()) return null
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {Array.from({ length: pieces }, (_, i) => (
        <Piece key={i} i={i} x={width / 2} y={top} reach={width * 0.62} />
      ))}
    </View>
  )
}

function Piece({ i, x, y, reach }: { i: number; x: number; y: number; reach: number }) {
  const t = useSharedValue(0)
  const time = 1700 + spread(i, 1) * 900
  useEffect(() => {
    t.set(withDelay(120 + spread(i, 2) * 160, withTiming(1, { duration: time, easing: Easing.linear })))
  }, [i, t, time])
  const side = (spread(i, 3) - 0.5) * 2 * reach
  const lift = 190 + spread(i, 4) * 250
  const turns = (spread(i, 5) - 0.5) * 1500
  const flat = spread(i, 6) * 700
  const wide = 7 + spread(i, 7) * 6
  const style = useAnimatedStyle(() => {
    const p = t.get()
    return {
      opacity: p === 0 ? 0 : interpolate(p, [0, 0.7, 1], [1, 1, 0]),
      transform: [
        // Thrown up and out, slowed by the air, then falling.
        { translateX: side * (1 - (1 - p) * (1 - p)) },
        { translateY: -lift * 2.4 * p + (lift * 2.4 + 230) * p * p },
        { rotate: `${turns * p}deg` },
        { rotateX: `${flat * p}deg` },
      ],
    }
  })
  return <Animated.View style={[{ position: 'absolute', left: x - wide / 2, top: y, width: wide, height: i % 4 === 0 ? wide : wide * 1.7, borderRadius: i % 4 === 0 ? wide / 2 : 2, backgroundColor: PAPER[i % PAPER.length] }, style]} />
}
