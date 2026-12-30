import { Text as RNText, type StyleProp, type TextProps as RNTextProps, type TextStyle } from 'react-native'
import { useLargeText } from '@/hooks/useLargeText'
import { colors, fonts } from '@/theme'

const VARIANTS = {
  display: { fontFamily: fonts.serif, fontSize: 32, lineHeight: 39, color: colors.deep, letterSpacing: -0.4 },
  h1: { fontFamily: fonts.serif, fontSize: 25, lineHeight: 32, color: colors.deep, letterSpacing: -0.2 },
  h2: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 24, color: colors.text, letterSpacing: -0.2 },
  h3: { fontFamily: fonts.semibold, fontSize: 15.5, lineHeight: 21, color: colors.text },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: colors.text },
  small: { fontFamily: fonts.regular, fontSize: 13.5, lineHeight: 19, color: colors.textMuted },
  caption: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 16, color: colors.textMuted },
  label: { fontFamily: fonts.medium, fontSize: 13.5, lineHeight: 18, color: colors.text },
  overline: { fontFamily: fonts.semibold, fontSize: 11.5, lineHeight: 15, color: colors.mutedPurple, letterSpacing: 1, textTransform: 'uppercase' },
} as const satisfies Record<string, TextStyle>

export type TextVariant = keyof typeof VARIANTS
export type FontWeight = 'regular' | 'medium' | 'semibold' | 'bold' | 'heavy'

export interface TextProps extends RNTextProps {
  variant?: TextVariant
  weight?: FontWeight
  color?: string
  align?: TextStyle['textAlign']
  size?: number
  style?: StyleProp<TextStyle>
}

/** All text in the app goes through here so type sizes, fonts and colours stay consistent. */
export function Text({ variant = 'body', weight, color, align, size, style, ...rest }: TextProps) {
  const large = useLargeText()
  const heading = variant === 'display' || variant === 'h1' || variant === 'h2'
  return (
    <RNText
      // Large accessibility sizes are respected, up to a point where layouts still hold together.
      maxFontSizeMultiplier={1.4}
      accessibilityRole={heading ? 'header' : undefined}
      {...rest}
      style={[
        VARIANTS[variant],
        weight && { fontFamily: fonts[weight] },
        size != null && { fontSize: size, lineHeight: Math.round(size * (heading ? 1.24 : 1.42)) },
        color != null && { color },
        align && { textAlign: align },
        style,
        heading && large && { lineHeight: undefined },
      ]}
    />
  )
}
