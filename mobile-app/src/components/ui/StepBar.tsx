import { useEffect } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated'
import { colors } from '@/theme'
import { Check } from './icons'
import { Press } from './Press'
import { Text } from './Text'

/** Numbered steps in a row. Finished ones get a tick; `reach` is the last one that can be opened by tapping. */
export function StepBar({ steps, at, reach, onChange }: { steps: string[]; at: number; reach: number; onChange: (step: number) => void }) {
  return (
    <View style={styles.row} accessibilityRole="tablist">
      {steps.map((label, i) => {
        const done = i < at
        const current = i === at
        return (
          <View key={label} style={[styles.part, i > 0 && { flex: 1 }]}>
            {i > 0 && <Line full={i <= at} />}
            <Press
              onPress={() => onChange(i)}
              disabled={i > reach || current}
              accessibilityRole="tab"
              accessibilityLabel={`Step ${i + 1} of ${steps.length}: ${label}`}
              accessibilityState={{ selected: current, disabled: i > reach }}
              hitSlop={8}
              style={styles.step}
            >
              <View style={[styles.circle, (done || current) && { backgroundColor: colors.purple, borderColor: colors.purple }]}>
                {done ? (
                  <Check size={13} color={colors.white} strokeWidth={3.2} />
                ) : (
                  <Text variant="caption" weight="bold" color={current ? colors.white : colors.textMuted} allowFontScaling={false}>
                    {i + 1}
                  </Text>
                )}
              </View>
              <Text variant="label" weight={current ? 'semibold' : 'medium'} color={current ? colors.purple : done ? colors.text : colors.textMuted} maxFontSizeMultiplier={1.15}>
                {label}
              </Text>
            </Press>
          </View>
        )
      })}
    </View>
  )
}

function Line({ full }: { full: boolean }) {
  const calm = useReducedMotion()
  const amount = useSharedValue(full ? 1 : 0)
  useEffect(() => {
    amount.set(calm ? (full ? 1 : 0) : withTiming(full ? 1 : 0, { duration: 320 }))
  }, [full, calm, amount])
  const style = useAnimatedStyle(() => ({ transform: [{ scaleX: amount.get() }] }))
  return (
    <View style={styles.line}>
      <Animated.View style={[styles.filled, style]} />
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  part: { flexDirection: 'row', alignItems: 'center' },
  step: { flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: 32 },
  circle: { width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, borderColor: colors.borderStrong, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  line: { flex: 1, minWidth: 12, height: 2, borderRadius: 1, marginHorizontal: 9, backgroundColor: colors.border, overflow: 'hidden' },
  filled: { flex: 1, backgroundColor: colors.purple, transformOrigin: 'left' },
})
