import { StyleSheet, View } from 'react-native'
import { Check, Minus } from '@/components/ui/icons'
import { Text } from '@/components/ui/Text'
import { FEATURE_LABELS } from '@/lib/entitlements'
import type { TierGroup } from '@/lib/plans'
import { colors } from '@/theme'
import type { Plan } from '@/types/api'

/** Feature table generated from what each plan is configured to include. */
export function PlanComparison({ groups }: { groups: TierGroup[] }) {
  const plans = groups.map((g) => ({ tier: g.tier, plan: (g.free ?? g.monthly ?? g.yearly) as Plan }))
  const labels = FEATURE_LABELS as Record<string, string>
  const keys = Object.keys(labels).filter((k) => plans.some((p) => p.plan.features?.includes(k)))
  const rows: { label: string; cells: (string | boolean)[] }[] = [
    { label: 'Cards', cells: plans.map((p) => String(p.plan.maxModes)) },
    { label: 'Business pages', cells: plans.map((p) => String(p.plan.maxBusinesses ?? 1)) },
    { label: 'Designs', cells: plans.map((p) => (p.tier === 'Free' ? 'Free' : p.tier === 'Pro' ? 'Free + premium' : 'All, incl. business')) },
    ...keys.map((k) => ({ label: labels[k]!, cells: plans.map((p) => !!p.plan.features?.includes(k)) })),
  ]
  return (
    <View>
      <View style={[styles.row, styles.head]}>
        <Text variant="caption" style={styles.name}>
          Compare plans
        </Text>
        {plans.map((p) => (
          <Text key={p.tier} variant="label" weight="bold" align="center" style={styles.cell} numberOfLines={1} adjustsFontSizeToFit>
            {p.tier}
          </Text>
        ))}
      </View>
      {rows.map((r) => (
        <View key={r.label} style={styles.row} accessible accessibilityLabel={`${r.label}. ${plans.map((p, i) => `${p.tier}: ${r.cells[i] === true ? 'included' : r.cells[i] === false ? 'not included' : r.cells[i]}`).join('. ')}`}>
          <Text variant="small" color={colors.text} style={styles.name}>
            {r.label}
          </Text>
          {r.cells.map((c, i) => (
            <View key={i} style={styles.cell}>
              {typeof c === 'string' ? (
                <Text variant="caption" align="center" color={colors.text}>
                  {c}
                </Text>
              ) : c ? (
                <Check size={17} color={colors.success} />
              ) : (
                <Minus size={16} color={colors.textFaint} />
              )}
            </View>
          ))}
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  head: { paddingTop: 0 },
  name: { flex: 1.5 },
  cell: { flex: 1, alignItems: 'center' },
})
