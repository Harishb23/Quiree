import { createContext, useContext, type ReactNode } from 'react'
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native'
import { colors, radius, shadow } from '@/theme'
import { ChevronRight, type LucideIcon } from './icons'
import { Press } from './Press'
import { Text } from './Text'

/** Space a card already leaves between its children, so its heading doesn't add it a second time. */
const CardGap = createContext(0)
const HEADER_SPACE = 14

export function Card({
  children,
  style,
  padded = true,
  list = false,
  tone = 'plain',
  onPress,
  accessibilityLabel,
}: {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  padded?: boolean
  /** Holds ListRows: room at the sides, rows touch each other. */
  list?: boolean
  tone?: 'plain' | 'mist' | 'gold'
  onPress?: () => void
  accessibilityLabel?: string
}) {
  const look = [styles.card, padded && styles.padded, list && { paddingVertical: 3 }, tone === 'mist' && styles.mist, tone === 'gold' && styles.gold, style]
  const body = <CardGap.Provider value={Number(StyleSheet.flatten(style)?.gap ?? 0)}>{children}</CardGap.Provider>
  if (!onPress) return <View style={look}>{body}</View>
  return (
    <Press onPress={onPress} accessibilityLabel={accessibilityLabel} scaleTo={0.985} style={look}>
      {body}
    </Press>
  )
}

export function CardHeader({ title, subtitle, action, icon: Icon }: { title: string; subtitle?: string; action?: ReactNode; icon?: LucideIcon }) {
  const gap = useContext(CardGap)
  return (
    <View style={[styles.header, { marginBottom: Math.max(0, HEADER_SPACE - gap) }]}>
      {Icon && <IconTile icon={Icon} size={38} />}
      <View style={styles.grow}>
        <Text variant="h3" weight="bold">
          {title}
        </Text>
        {subtitle ? (
          <Text variant="small" style={{ marginTop: 2 }}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {action}
    </View>
  )
}

/** Rounded square holding an icon, used across lists and stat tiles. */
export function IconTile({ icon: Icon, size = 42, gold = false, color, style }: { icon: LucideIcon; size?: number; gold?: boolean; color?: string; style?: StyleProp<ViewStyle> }) {
  return (
    <View
      style={[
        { width: size, height: size, borderRadius: size * 0.32, alignItems: 'center', justifyContent: 'center', backgroundColor: gold ? colors.goldSoft : colors.lavender },
        style,
      ]}
    >
      <Icon size={size * 0.48} color={color ?? (gold ? colors.goldDark : colors.purple)} strokeWidth={2} />
    </View>
  )
}

/** One tappable line in a menu: icon, title, optional note and value. */
export function ListRow({
  icon,
  title,
  subtitle,
  value,
  onPress,
  right,
  danger = false,
  gold = false,
  last = false,
}: {
  icon?: LucideIcon
  title: string
  subtitle?: string
  value?: string
  onPress?: () => void
  right?: ReactNode
  danger?: boolean
  gold?: boolean
  last?: boolean
}) {
  const body = (
    <>
      {icon && <IconTile icon={icon} size={38} gold={gold} color={danger ? colors.danger : undefined} style={danger ? { backgroundColor: colors.dangerBg } : undefined} />}
      <View style={styles.grow}>
        <Text variant="label" size={15} color={danger ? colors.danger : colors.text}>
          {title}
        </Text>
        {subtitle ? <Text variant="caption">{subtitle}</Text> : null}
      </View>
      {value ? (
        <Text variant="small" numberOfLines={1} style={{ flexShrink: 1 }}>
          {value}
        </Text>
      ) : null}
      {right ?? (onPress && <ChevronRight size={18} color={colors.textFaint} />)}
    </>
  )
  const look = [styles.row, !last && styles.rowLine]
  if (!onPress) return <View style={look}>{body}</View>
  return (
    <Press onPress={onPress} accessibilityLabel={subtitle ? `${title}. ${subtitle}` : title} scaleTo={0.985} style={look}>
      {body}
    </Press>
  )
}

export const Divider = ({ style }: { style?: StyleProp<ViewStyle> }) => <View style={[styles.divider, style]} />

/** Title above a group of cards. */
export function SectionTitle({ title, action, style }: { title: string; action?: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.sectionTitle, style]}>
      <Text variant="h2" style={styles.grow}>
        {title}
      </Text>
      {action}
    </View>
  )
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, ...shadow.sm },
  padded: { padding: 16 },
  mist: { backgroundColor: colors.mist },
  gold: { backgroundColor: '#fffaf0', borderColor: colors.warningBorder },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  grow: { flex: 1, minWidth: 0 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, minHeight: 56 },
  rowLine: { borderBottomWidth: 1, borderBottomColor: colors.border },
  divider: { height: 1, backgroundColor: colors.border },
  sectionTitle: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8 },
})
