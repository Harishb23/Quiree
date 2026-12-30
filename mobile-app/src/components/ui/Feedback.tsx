import { useEffect, type ReactNode } from 'react'
import { ActivityIndicator, StyleSheet, View, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native'
import Animated, { cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated'
import { colors, radius } from '@/theme'
import { Button } from './Button'
import { IconTile } from './Card'
import { CircleAlert, CircleCheck, Info, RefreshCw, type LucideIcon } from './icons'
import { Text } from './Text'

export type Tone = 'success' | 'error' | 'info' | 'warning'

const TONES: Record<Tone, { bg: string; border: string; ink: string; icon: LucideIcon }> = {
  success: { bg: colors.successBg, border: colors.successBorder, ink: '#14663f', icon: CircleCheck },
  error: { bg: colors.dangerBg, border: colors.dangerBorder, ink: '#a5262c', icon: CircleAlert },
  info: { bg: colors.mist, border: colors.borderStrong, ink: colors.royal, icon: Info },
  warning: { bg: colors.warningBg, border: colors.warningBorder, ink: '#7f4d08', icon: CircleAlert },
}

export function Alert({ tone = 'error', children, action, style }: { tone?: Tone; children: ReactNode; action?: ReactNode; style?: StyleProp<ViewStyle> }) {
  const t = TONES[tone]
  return (
    <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={[styles.alert, { backgroundColor: t.bg, borderColor: t.border }, style]}>
      <t.icon size={18} color={t.ink} style={{ marginTop: 1 }} />
      <View style={{ flex: 1, gap: 8 }}>
        <Text variant="small" color={t.ink}>
          {children}
        </Text>
        {action}
      </View>
    </View>
  )
}

export type BadgeTone = 'violet' | 'gold' | 'green' | 'gray' | 'amber' | 'red'

const BADGES: Record<BadgeTone, { bg: string; ink: string }> = {
  violet: { bg: colors.lavender, ink: colors.royal },
  gold: { bg: colors.goldSoft, ink: '#7a5410' },
  green: { bg: colors.successBg, ink: '#14663f' },
  gray: { bg: '#f1eff4', ink: '#5f5670' },
  amber: { bg: colors.warningBg, ink: '#7f4d08' },
  red: { bg: colors.dangerBg, ink: '#a5262c' },
}

export function Badge({ children, tone = 'violet', icon: Icon, style }: { children: ReactNode; tone?: BadgeTone; icon?: LucideIcon; style?: StyleProp<ViewStyle> }) {
  const t = BADGES[tone]
  return (
    <View style={[styles.badge, { backgroundColor: t.bg }, style]}>
      {Icon && <Icon size={12} color={t.ink} strokeWidth={2.4} />}
      <Text variant="caption" weight="semibold" color={t.ink} numberOfLines={1}>
        {children}
      </Text>
    </View>
  )
}

export function Loader({ label, style }: { label?: string; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.center, style]} accessibilityRole="progressbar" accessibilityLabel={label ?? 'Loading'}>
      <ActivityIndicator size="large" color={colors.purple} />
      {label ? <Text variant="small">{label}</Text> : null}
    </View>
  )
}

export function EmptyState({ icon, title, text, action, style }: { icon?: LucideIcon; title: string; text?: string; action?: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.center, { paddingVertical: 36 }, style]}>
      {icon && <IconTile icon={icon} size={64} />}
      <Text variant="h2" align="center" style={{ marginTop: 6 }}>
        {title}
      </Text>
      {text ? (
        <Text variant="small" align="center" style={{ maxWidth: 320 }}>
          {text}
        </Text>
      ) : null}
      {action ? <View style={{ marginTop: 8 }}>{action}</View> : null}
    </View>
  )
}

export function ErrorState({ message, onRetry, title = 'Couldn’t load this' }: { message: string; onRetry?: () => void; title?: string }) {
  return (
    <EmptyState
      icon={CircleAlert}
      title={title}
      text={message}
      action={
        onRetry && (
          <Button variant="secondary" icon={RefreshCw} onPress={onRetry}>
            Try again
          </Button>
        )
      }
    />
  )
}

/** Grey placeholder that softly pulses while content loads. */
export function Skeleton({ width = '100%', height = 16, rounded = 10, style }: { width?: DimensionValue; height?: number; rounded?: number; style?: StyleProp<ViewStyle> }) {
  const calm = useReducedMotion()
  const opacity = useSharedValue(0.55)
  useEffect(() => {
    if (!calm) opacity.set(withRepeat(withTiming(1, { duration: 800 }), -1, true))
    return () => cancelAnimation(opacity)
  }, [calm, opacity])
  const animated = useAnimatedStyle(() => ({ opacity: opacity.value }))
  return <Animated.View style={[{ width, height, borderRadius: rounded, backgroundColor: colors.soft }, animated, style]} />
}

export function SkeletonList({ rows = 4, height = 86 }: { rows?: number; height?: number }) {
  return (
    <View style={{ gap: 12 }} accessibilityLabel="Loading" accessibilityRole="progressbar">
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} height={height} rounded={radius.lg} />
      ))}
    </View>
  )
}

export function ProgressBar({ value, color = colors.purple, height = 8, label }: { value: number; color?: string; height?: number; label?: string }) {
  const pct = Math.max(0, Math.min(100, value))
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: pct }}
      style={{ height, borderRadius: height, backgroundColor: colors.soft, overflow: 'hidden' }}
    >
      <View style={{ width: `${pct}%`, height: '100%', borderRadius: height, backgroundColor: color }} />
    </View>
  )
}

const styles = StyleSheet.create({
  alert: { flexDirection: 'row', gap: 10, padding: 13, borderRadius: radius.md, borderWidth: 1 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, paddingVertical: 4, borderRadius: radius.pill, alignSelf: 'flex-start', maxWidth: '100%' },
  center: { alignItems: 'center', justifyContent: 'center', gap: 10, padding: 24 },
})
