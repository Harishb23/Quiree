import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { TrendingDown, TrendingUp, type LucideIcon } from '@/components/ui/icons'
import { IconTile } from '@/components/ui/Card'
import { Press } from '@/components/ui/Press'
import { Text } from '@/components/ui/Text'
import type { Delta } from '@/lib/insights'
import { colors, radius, shadow } from '@/theme'

/** One headline figure. `value` may also be a word (the plan or template in use). */
export function StatTile({ label, value, hint, icon, gold, delta, onPress }: { label: string; value: ReactNode; hint?: string; icon?: LucideIcon; gold?: boolean; delta?: Delta | null; onPress?: () => void }) {
  const text = typeof value === 'string' && value.length > 7
  const Arrow = delta?.kind === 'down' ? TrendingDown : TrendingUp
  const body = (
    <>
      {icon && <IconTile icon={icon} size={34} gold={gold} />}
      <Text variant="h1" weight="bold" size={text ? 16 : 25} numberOfLines={text ? 2 : 1} adjustsFontSizeToFit={!text} maxFontSizeMultiplier={text ? 1.15 : 1.4} style={{ marginTop: icon ? 9 : 0, lineHeight: text ? 21 : 31 }}>
        {value}
      </Text>
      <Text variant="caption" weight="medium">
        {label}
      </Text>
      {delta && (delta.kind === 'up' || delta.kind === 'down') ? (
        <View style={styles.delta} accessible accessibilityLabel={delta.label}>
          <Arrow size={13} color={delta.kind === 'up' ? colors.success : colors.danger} />
          <Text variant="caption" weight="semibold" color={delta.kind === 'up' ? colors.success : colors.danger}>
            {delta.percent}%
          </Text>
        </View>
      ) : delta && delta.kind !== 'none' ? (
        <Text variant="caption" style={{ marginTop: 3 }}>
          {delta.kind === 'new' ? 'New this period' : 'No change'}
        </Text>
      ) : null}
      {hint ? (
        <Text variant="caption" color={gold ? colors.textGold : colors.textFaint} style={{ marginTop: 3 }}>
          {hint}
        </Text>
      ) : null}
    </>
  )
  const box = [styles.tile, gold && styles.gold]
  return onPress ? (
    <Press onPress={onPress} style={box}>
      {body}
    </Press>
  ) : (
    <View style={box}>{body}</View>
  )
}

const styles = StyleSheet.create({
  tile: { flexGrow: 1, padding: 14, borderRadius: radius.lg, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, ...shadow.sm },
  gold: { backgroundColor: '#fffdf7', borderColor: '#eddcb3' },
  delta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
})
