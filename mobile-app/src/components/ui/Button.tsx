import type { ReactNode } from 'react'
import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { colors, fonts, gradients, radius, shadow } from '@/theme'
import { haptics } from '@/lib/haptics'
import type { LucideIcon } from './icons'
import { Press } from './Press'
import { Text } from './Text'

export type ButtonVariant = 'primary' | 'premium' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'light'
export type ButtonSize = 'sm' | 'md' | 'lg'

const HEIGHT: Record<ButtonSize, number> = { sm: 36, md: 46, lg: 54 }
const FONT: Record<ButtonSize, number> = { sm: 13, md: 15, lg: 16 }
const INK: Record<ButtonVariant, string> = {
  primary: colors.white,
  premium: '#3a2708',
  secondary: colors.royal,
  outline: colors.royal,
  ghost: colors.purple,
  danger: colors.white,
  light: colors.deep,
}

export interface ButtonProps {
  children?: ReactNode
  onPress?: () => void
  variant?: ButtonVariant
  size?: ButtonSize
  icon?: LucideIcon
  iconRight?: LucideIcon
  loading?: boolean
  disabled?: boolean
  /** Fills the available width. */
  full?: boolean
  accessibilityLabel?: string
  style?: StyleProp<ViewStyle>
}

export function Button({
  children,
  onPress,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconRight: IconRight,
  loading = false,
  disabled = false,
  full = false,
  accessibilityLabel,
  style,
}: ButtonProps) {
  const ink = INK[variant]
  const off = disabled || loading
  const iconSize = size === 'sm' ? 15 : 18
  // Buttons sharing a row get their width from it, so the padding is only a margin: keep it small and labels fit.
  const sharesRow = StyleSheet.flatten(style)?.flex != null
  const gradient = variant === 'primary' ? gradients.brand : variant === 'premium' ? gradients.premium : null
  return (
    <Press
      onPress={() => {
        haptics.tap()
        onPress?.()
      }}
      disabled={off}
      accessibilityLabel={accessibilityLabel ?? (typeof children === 'string' ? children : undefined)}
      accessibilityState={{ disabled: off, busy: loading }}
      hitSlop={size === 'sm' ? 6 : 0}
      style={[
        styles.base,
        { minHeight: HEIGHT[size], paddingHorizontal: sharesRow ? 9 : size === 'sm' ? 13 : size === 'md' ? 18 : 22 },
        SURFACE[variant],
        full && styles.full,
        disabled && !loading && styles.disabled,
        style,
      ]}
    >
      {gradient && (
        <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[StyleSheet.absoluteFill, { borderRadius: radius.sm }]} />
      )}
      {loading ? (
        <ActivityIndicator size="small" color={ink} />
      ) : (
        Icon && (
          <View>
            <Icon size={iconSize} color={ink} strokeWidth={2.1} />
          </View>
        )
      )}
      {children != null && children !== false && (
        // With larger text set on the phone, a label shrinks a little before it would be cut off.
        <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={{ fontFamily: fonts.semibold, fontSize: FONT[size], lineHeight: FONT[size] + 6, color: ink, flexShrink: 1 }}>
          {children}
        </Text>
      )}
      {IconRight && !loading && (
        <View>
          <IconRight size={iconSize} color={ink} strokeWidth={2.1} />
        </View>
      )}
    </Press>
  )
}

export function IconButton({
  icon: Icon,
  label,
  onPress,
  color = colors.royal,
  size = 40,
  iconSize = 20,
  tone = 'plain',
  disabled = false,
  style,
}: {
  icon: LucideIcon
  /** Read out by screen readers. */
  label: string
  onPress?: () => void
  color?: string
  size?: number
  iconSize?: number
  tone?: 'plain' | 'soft' | 'outline' | 'danger'
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}) {
  return (
    <Press
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      hitSlop={size < 40 ? 6 : 2}
      scaleTo={0.9}
      style={[
        styles.icon,
        { width: size, height: size, borderRadius: Math.min(size / 2, 14) },
        tone === 'soft' && { backgroundColor: colors.soft },
        tone === 'outline' && { borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white },
        tone === 'danger' && { backgroundColor: colors.dangerBg },
        disabled && { opacity: 0.35 },
        style,
      ]}
    >
      <Icon size={iconSize} color={tone === 'danger' ? colors.danger : color} strokeWidth={2} />
    </Press>
  )
}

/** Buttons side by side, wrapping onto the next line when there isn't room. */
export function ButtonRow({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.row, style]}>{children}</View>
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  full: { alignSelf: 'stretch' },
  disabled: { opacity: 0.5 },
  icon: { alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
})

const SURFACE: Record<ButtonVariant, ViewStyle> = {
  primary: { backgroundColor: colors.purple, ...shadow.sm },
  premium: { backgroundColor: colors.gold, ...shadow.sm },
  secondary: { backgroundColor: colors.lavender },
  outline: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.borderStrong },
  ghost: { backgroundColor: 'transparent' },
  danger: { backgroundColor: colors.danger },
  light: { backgroundColor: colors.white, ...shadow.sm },
}
