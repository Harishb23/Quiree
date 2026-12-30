import { View } from 'react-native'
import { Text } from '@/components/ui/Text'
import { formatCount, SERIES_COLORS } from '@/lib/insights'
import { colors } from '@/theme'

/** Ranked horizontal bars, one hue, with the exact number at the end of each row. */
export function BarBreakdown({ items, color = SERIES_COLORS.views, format = formatCount }: { items: { key: string; label: string; value: number; hint?: string }[]; color?: string; format?: (n: number) => string }) {
  const max = Math.max(1, ...items.map((i) => i.value))
  return (
    <View style={{ gap: 13 }}>
      {items.map((i) => (
        <View key={i.key} accessible accessibilityLabel={`${i.label}: ${format(i.value)}${i.hint ? `, ${i.hint}` : ''}`} style={{ gap: 5 }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10 }}>
            <Text variant="small" color={colors.text} style={{ flex: 1 }} numberOfLines={1}>
              {i.label}
              {i.hint ? <Text variant="caption"> · {i.hint}</Text> : null}
            </Text>
            <Text variant="label" weight="bold">
              {format(i.value)}
            </Text>
          </View>
          <View style={{ height: 10, backgroundColor: colors.soft }}>
            <View style={{ height: 10, width: `${i.value > 0 ? Math.max(2, (i.value / max) * 100) : 0}%`, backgroundColor: color, borderTopRightRadius: 4, borderBottomRightRadius: 4 }} />
          </View>
        </View>
      ))}
    </View>
  )
}
