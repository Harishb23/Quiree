import { useMemo, useState } from 'react'
import { Platform, StyleSheet, View, type GestureResponderEvent } from 'react-native'
import Svg, { Circle, Line, Path } from 'react-native-svg'
import { Button } from '@/components/ui/Button'
import { ChartColumn, Hash } from '@/components/ui/icons'
import { Text } from '@/components/ui/Text'
import { formatCount, niceMax, shortDate } from '@/lib/insights'
import { colors, radius, shadow } from '@/theme'

export interface TrendSeries {
  key: string
  label: string
  color: string
}

export interface TrendPoint {
  /** yyyy-MM-dd */
  date: string
  values: Record<string, number>
}

const HEIGHT = 208
const M = { top: 12, right: 10, bottom: 26, left: 40 }

/**
 * Line chart with one axis. Touch it (or slide sideways) to read a day; "Table" lists every value. The first series
 * gets a light wash so the main figure stands out.
 */
export function TrendChart({ points, series, title, format = formatCount }: { points: TrendPoint[]; series: TrendSeries[]; title: string; format?: (n: number) => string }) {
  const [width, setWidth] = useState(0)
  const [active, setActive] = useState<number | null>(null)
  const [table, setTable] = useState(false)

  const n = points.length
  const max = useMemo(() => niceMax(Math.max(0, ...points.flatMap((p) => series.map((s) => p.values[s.key] ?? 0)))), [points, series])
  const empty = points.every((p) => series.every((s) => !p.values[s.key]))
  const plotW = Math.max(1, width - M.left - M.right)
  const plotH = HEIGHT - M.top - M.bottom
  const x = (i: number) => M.left + (n <= 1 ? plotW / 2 : (i * plotW) / (n - 1))
  const y = (v: number) => M.top + plotH - (v / max) * plotH
  const line = (key: string) => points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.values[key] ?? 0).toFixed(1)}`).join(' ')
  const totals = series.map((s) => ({ ...s, total: points.reduce((sum, p) => sum + (p.values[s.key] ?? 0), 0) }))

  // Few enough date labels that they never touch; the last one always shows.
  const slots = Math.max(2, Math.floor(plotW / 64))
  const every = Math.max(1, Math.ceil(n / slots))
  const labels = points.flatMap((p, i) => (i === n - 1 || (i % every === 0 && n - 1 - i >= every * 0.7) ? [{ i, text: shortDate(p.date) }] : []))

  const read = (at: number) => {
    if (!n || !width) return
    setActive(Math.min(n - 1, Math.max(0, Math.round(((at - M.left) / plotW) * (n - 1)))))
  }
  const touch = (e: GestureResponderEvent) => read(e.nativeEvent.locationX)
  const point = active != null ? points[active] : undefined
  const tipWidth = 168

  return (
    <View style={{ gap: 12 }}>
      <View style={styles.head}>
        {series.length > 1 && (
          <View style={styles.legend} accessibilityLabel="Legend">
            {series.map((s) => (
              <View key={s.key} style={styles.key}>
                <View style={[styles.swatch, { backgroundColor: s.color }]} />
                <Text variant="caption" weight="medium" color={colors.text}>
                  {s.label}
                </Text>
              </View>
            ))}
          </View>
        )}
        <View style={{ flex: 1 }} />
        <Button size="sm" variant="ghost" icon={table ? ChartColumn : Hash} accessibilityLabel={table ? 'Show the chart' : 'Show the numbers as a table'} onPress={() => setTable((t) => !t)}>
          {table ? 'Chart' : 'Table'}
        </Button>
      </View>

      {table ? (
        <View style={styles.table}>
          <Row strong cells={['Date', ...series.map((s) => s.label)]} />
          {[...points].reverse().map((p) => (
            <Row key={p.date} cells={[shortDate(p.date), ...series.map((s) => format(p.values[s.key] ?? 0))]} />
          ))}
        </View>
      ) : (
        <View
          onLayout={(e) => setWidth(Math.round(e.nativeEvent.layout.width))}
          style={{ height: HEIGHT }}
          accessible
          accessibilityRole="image"
          accessibilityLabel={`${title}. ${totals.map((s) => `${s.label}: ${format(s.total)} in total`).join('. ')}`}
          onStartShouldSetResponder={() => true}
          onMoveShouldSetResponder={() => true}
          onResponderGrant={touch}
          onResponderMove={touch}
          {...(Platform.OS === 'web' ? { onPointerMove: (e: { nativeEvent: { offsetX: number } }) => read(e.nativeEvent.offsetX), onPointerLeave: () => setActive(null) } : null)}
        >
          {width > 0 && (
            <View pointerEvents="none" style={StyleSheet.absoluteFill}>
              <Svg width={width} height={HEIGHT}>
                {[0, max / 2, max].map((t) => (
                  <Line key={t} x1={M.left} x2={width - M.right} y1={y(t)} y2={y(t)} stroke={colors.border} strokeWidth={1} />
                ))}
                {series[0] && n > 1 && <Path d={`${line(series[0].key)} L${x(n - 1)},${y(0)} L${x(0)},${y(0)} Z`} fill={series[0].color} opacity={0.1} />}
                {series.map((s) => (
                  <Path key={s.key} d={line(s.key)} fill="none" stroke={s.color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
                ))}
                {point && <Line x1={x(active!)} x2={x(active!)} y1={M.top} y2={M.top + plotH} stroke={colors.textFaint} strokeWidth={1} />}
                {point && series.map((s) => <Circle key={s.key} cx={x(active!)} cy={y(point.values[s.key] ?? 0)} r={5} fill={s.color} stroke={colors.white} strokeWidth={2} />)}
              </Svg>
              {[0, max / 2, max].map((t) => (
                <Text key={t} variant="caption" size={11} align="right" maxFontSizeMultiplier={1.1} numberOfLines={1} style={{ position: 'absolute', left: 0, width: M.left - 7, top: y(t) - 8 }}>
                  {format(Math.round(t))}
                </Text>
              ))}
              {labels.map(({ i, text }) => (
                <Text
                  key={i}
                  variant="caption"
                  size={11}
                  maxFontSizeMultiplier={1.1}
                  align={i === 0 ? 'left' : i === n - 1 ? 'right' : 'center'}
                  style={{ position: 'absolute', top: HEIGHT - 18, width: 60, left: i === 0 ? x(0) : i === n - 1 ? x(i) - 60 : x(i) - 30 }}
                >
                  {text}
                </Text>
              ))}
              {empty && (
                <View style={styles.empty}>
                  <Text variant="small" align="center" style={styles.emptyText}>
                    No activity recorded in this period yet.
                  </Text>
                </View>
              )}
              {point && !empty && (
                <View style={[styles.tip, { width: tipWidth, left: Math.min(Math.max(x(active!) - tipWidth / 2, 0), Math.max(0, width - tipWidth)) }]} accessibilityLiveRegion="polite">
                  <Text variant="caption" weight="semibold" color={colors.text}>
                    {shortDate(point.date)}
                  </Text>
                  {series.map((s) => (
                    <View key={s.key} style={styles.key}>
                      <View style={[styles.swatch, { backgroundColor: s.color }]} />
                      <Text variant="caption" style={{ flex: 1 }} numberOfLines={1}>
                        {s.label}
                      </Text>
                      <Text variant="caption" weight="bold" color={colors.text}>
                        {format(point.values[s.key] ?? 0)}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}
        </View>
      )}
    </View>
  )
}

function Row({ cells, strong }: { cells: string[]; strong?: boolean }) {
  return (
    <View style={styles.row}>
      {cells.map((c, i) => (
        <Text key={i} variant="caption" numberOfLines={1} align={i ? 'right' : 'left'} weight={strong || !i ? 'semibold' : 'regular'} color={strong ? colors.textMuted : colors.text} style={{ flex: i ? 1 : 1.1 }}>
          {c}
        </Text>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 36 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: 4, flexShrink: 1 },
  key: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  swatch: { width: 11, height: 11, borderRadius: 3.5 },
  empty: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', paddingLeft: M.left, paddingBottom: M.bottom },
  emptyText: { backgroundColor: colors.white, paddingHorizontal: 10, paddingVertical: 4 },
  tip: { position: 'absolute', top: 0, gap: 3, paddingHorizontal: 11, paddingVertical: 8, borderRadius: radius.sm, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, ...shadow.md },
  table: { borderTopWidth: 1, borderTopColor: colors.border },
  row: { flexDirection: 'row', gap: 8, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
})
