import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react'
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native'
import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { haptics } from '@/lib/haptics'
import { colors, GUTTER, radius, shadow } from '@/theme'
import { Button } from './Button'
import { Check, ChevronLeft, ChevronRight, Star, type LucideIcon } from './icons'
import { Press } from './Press'
import { Text } from './Text'

function Track({ checked }: { checked: boolean }) {
  const on = useSharedValue(checked ? 1 : 0)
  useEffect(() => {
    on.set(withTiming(checked ? 1 : 0, { duration: 160 }))
  }, [checked, on])
  const track = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(on.value, [0, 1], ['#d6cce2', colors.purple]) }))
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: on.value * 20 }] }))
  return (
    <Animated.View style={[styles.track, track]}>
      <Animated.View style={[styles.knob, knob]} />
    </Animated.View>
  )
}

export function Toggle({ checked, onChange, label, disabled = false }: { checked: boolean; onChange: (checked: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <Press
      onPress={() => {
        haptics.tap()
        onChange(!checked)
      }}
      disabled={disabled}
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked, disabled }}
      hitSlop={8}
      scaleTo={0.95}
      style={disabled ? { opacity: 0.5 } : undefined}
    >
      <Track checked={checked} />
    </Press>
  )
}

/** Title, explanation and a switch on one line. Tapping anywhere on it works. */
export function ToggleRow({ title, text, checked, onChange, disabled, last = true }: { title: string; text?: string; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean; last?: boolean }) {
  return (
    <Press
      onPress={() => {
        haptics.tap()
        onChange(!checked)
      }}
      disabled={disabled}
      accessibilityRole="switch"
      accessibilityLabel={title}
      accessibilityHint={text}
      accessibilityState={{ checked, disabled }}
      scaleTo={0.99}
      style={[styles.toggleRow, !last && styles.line, disabled && { opacity: 0.5 }]}
    >
      <View style={{ flex: 1 }}>
        <Text variant="label" size={15}>
          {title}
        </Text>
        {text ? <Text variant="small">{text}</Text> : null}
      </View>
      <Track checked={checked} />
    </Press>
  )
}

export function Checkbox({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <Press
      onPress={() => {
        haptics.tap()
        onChange(!checked)
      }}
      disabled={disabled}
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked, disabled }}
      scaleTo={0.99}
      style={[styles.checkRow, disabled && { opacity: 0.5 }]}
    >
      <View style={[styles.box, checked && { backgroundColor: colors.purple, borderColor: colors.purple }]}>{checked && <Check size={14} color={colors.white} strokeWidth={3} />}</View>
      <Text variant="label" style={{ flex: 1 }}>
        {label}
      </Text>
    </Press>
  )
}

export interface ChipOption<T extends string> {
  value: T
  label: string
  icon?: LucideIcon
  count?: number
  /** Small red dot, e.g. for a form section with a mistake in it. */
  alert?: boolean
}

export function Chip({ label, selected, onPress, icon: Icon, count, alert, role = 'button' }: { label: string; selected?: boolean; onPress?: () => void; icon?: LucideIcon; count?: number; alert?: boolean; role?: 'button' | 'tab' | 'checkbox' | 'radio' }) {
  const ink = selected ? colors.white : colors.royal
  return (
    <Press
      onPress={() => {
        haptics.tap()
        onPress?.()
      }}
      accessibilityRole={role}
      accessibilityLabel={count != null ? `${label}, ${count}` : label}
      accessibilityState={role === 'checkbox' || role === 'radio' ? { checked: !!selected } : { selected: !!selected }}
      scaleTo={0.95}
      style={[styles.chip, selected && { backgroundColor: colors.purple, borderColor: colors.purple }]}
    >
      {Icon && <Icon size={14} color={ink} />}
      <Text variant="label" color={ink} size={13}>
        {label}
      </Text>
      {count != null && (
        <Text variant="caption" weight="semibold" color={selected ? '#e8dcf7' : colors.textFaint}>
          {count}
        </Text>
      )}
      {alert && <View style={styles.dot} />}
    </Press>
  )
}

/** Horizontal row of choices that scrolls when it doesn't fit; bleeds to the screen edges. */
export function ChipTabs<T extends string>({ options, value, onChange, bleed = GUTTER, style }: { options: ChipOption<T>[]; value: T; onChange: (v: T) => void; bleed?: number; style?: StyleProp<ViewStyle> }) {
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null)
  const [places, setPlaces] = useState<Partial<Record<T, { x: number; width: number }>>>({})
  const [width, setWidth] = useState(0)
  const place = places[value]
  // Keeps the selected chip in the middle of the row.
  useEffect(() => {
    if (place && width) scroller.current?.scrollTo({ x: Math.max(0, place.x + place.width / 2 - width / 2), animated: true })
  }, [place, width])
  return (
    <ScrollView
      ref={scroller}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      accessibilityRole="tablist"
      style={[{ marginHorizontal: -bleed, flexGrow: 0 }, style]}
      contentContainerStyle={{ gap: 8, paddingHorizontal: bleed }}
    >
      {options.map((o) => (
        <View
          key={o.value}
          onLayout={(e) => {
            const { x, width: w } = e.nativeEvent.layout
            setPlaces((p) => (p[o.value]?.x === x && p[o.value]?.width === w ? p : { ...p, [o.value]: { x, width: w } }))
          }}
        >
          <Chip role="tab" label={o.label} icon={o.icon} count={o.count} alert={o.alert} selected={o.value === value} onPress={() => onChange(o.value)} />
        </View>
      ))}
    </ScrollView>
  )
}

/** Wrapping set of chips where several can be on. */
export function ChipSet<T extends string>({ options, selected, onToggle }: { options: { value: T; label: string }[]; selected: T[]; onToggle: (v: T) => void }) {
  return (
    <View style={styles.wrap}>
      {options.map((o) => (
        <Chip key={o.value} role="checkbox" label={o.label} selected={selected.includes(o.value)} onPress={() => onToggle(o.value)} />
      ))}
    </View>
  )
}

/** Two to four equal choices in one bar. */
export function Segmented<T extends string>({ options, value, onChange }: { options: { value: T; label: string; badge?: string; icon?: LucideIcon }[]; value: T; onChange: (v: T) => void }) {
  return (
    <View style={styles.segments} accessibilityRole="tablist">
      {options.map((o) => {
        const on = o.value === value
        return (
          <Press
            key={o.value}
            onPress={() => {
              haptics.tap()
              onChange(o.value)
            }}
            accessibilityRole="tab"
            accessibilityLabel={o.label}
            accessibilityState={{ selected: on }}
            scaleTo={0.98}
            style={[styles.segment, o.badge ? styles.segmentWithBadge : null, on && styles.segmentOn]}
          >
            {o.icon && <o.icon size={16} color={on ? colors.purple : colors.textMuted} />}
            <Text variant="label" weight={on ? 'semibold' : 'medium'} color={on ? colors.purple : colors.textMuted} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={{ flexShrink: 1 }}>
              {o.label}
            </Text>
            {o.badge ? (
              <View style={styles.segmentBadge}>
                <Text variant="caption" weight="semibold" size={11} color="#7a5410">
                  {o.badge}
                </Text>
              </View>
            ) : null}
          </Press>
        )
      })}
    </View>
  )
}

export function Pagination({ page, pageSize, total, onPage }: { page: number; pageSize: number; total: number; onPage: (page: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / pageSize))
  if (pages <= 1) return null
  return (
    <View style={styles.pages}>
      <Button size="sm" variant="outline" icon={ChevronLeft} disabled={page <= 1} onPress={() => onPage(page - 1)} accessibilityLabel="Previous page">
        Previous
      </Button>
      <Text variant="small">
        Page {page} of {pages}
      </Text>
      <Button size="sm" variant="outline" iconRight={ChevronRight} disabled={page >= pages} onPress={() => onPage(page + 1)} accessibilityLabel="Next page">
        Next
      </Button>
    </View>
  )
}

/** Star rating: tap to choose when onChange is given, otherwise just shows the score. */
export function Stars({ value, onChange, size = 18 }: { value: number; onChange?: (v: number) => void; size?: number }) {
  const row = [1, 2, 3, 4, 5].map((n) => {
    // Halves: 4.5 fills four stars and half of the fifth.
    const filled = Math.round(Math.max(0, Math.min(1, value - n + 1)) * 2) / 2
    const gold = <Star size={size} color={colors.goldDeep} fill={colors.gold} />
    const empty = <Star size={size} color={colors.borderStrong} fill="transparent" />
    const star =
      filled === 1 ? (
        gold
      ) : filled === 0 ? (
        empty
      ) : (
        <View>
          {empty}
          <View style={[styles.halfStar, { width: size / 2 }]}>{gold}</View>
        </View>
      )
    return onChange ? (
      <Press key={n} onPress={() => onChange(n)} hitSlop={4} scaleTo={0.85} accessibilityLabel={`${n} star${n === 1 ? '' : 's'}`} accessibilityState={{ selected: n === value }}>
        {star}
      </Press>
    ) : (
      <View key={n}>{star}</View>
    )
  })
  return (
    <View style={{ flexDirection: 'row', gap: onChange ? 8 : 2 }} accessible={!onChange} accessibilityLabel={onChange ? undefined : `${value} out of 5 stars`}>
      {row as ReactNode}
    </View>
  )
}

const styles = StyleSheet.create({
  halfStar: { position: 'absolute', left: 0, top: 0, bottom: 0, overflow: 'hidden' },
  track: { width: 48, height: 28, borderRadius: 14, padding: 3 },
  knob: { width: 22, height: 22, borderRadius: 11, backgroundColor: colors.white, ...shadow.sm },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10, minHeight: 52 },
  line: { borderBottomWidth: 1, borderBottomColor: colors.border },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 40 },
  box: { width: 22, height: 22, borderRadius: 7, borderWidth: 1.5, borderColor: colors.borderStrong, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    minHeight: 38,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.white,
  },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.danger },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  segments: { flexDirection: 'row', backgroundColor: colors.soft, borderRadius: radius.md, padding: 4, gap: 4 },
  segment: { flex: 1, minHeight: 40, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6, paddingHorizontal: 8 },
  // The badge moves below the label when both don't fit side by side.
  segmentWithBadge: { flexWrap: 'wrap', alignContent: 'center', rowGap: 2, paddingHorizontal: 4, paddingVertical: 5 },
  segmentOn: { backgroundColor: colors.white, ...shadow.sm },
  segmentBadge: { backgroundColor: colors.goldSoft, borderRadius: radius.pill, paddingHorizontal: 7, paddingVertical: 2 },
  pages: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
})
