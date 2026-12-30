import type { ReactNode } from 'react'
import { StyleSheet, useWindowDimensions, View } from 'react-native'
import { IconTile } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Feedback'
import { Check, Crown, Gem, Sparkles } from '@/components/ui/icons'
import { Text } from '@/components/ui/Text'
import { formatMoney } from '@/lib/format'
import { charge, planInterval, TIER_TAGLINE } from '@/lib/plans'
import { appWords } from '@/lib/words'
import { colors, radius, shadow } from '@/theme'
import type { Plan, PlanTier } from '@/types/api'

const ICON = { Free: Sparkles, Pro: Crown, Business: Gem } as const

/** One plan with its configured price and benefits; nothing here is hard-coded. */
export function PlanCard({ tier, plan, saving = 0, featured, highlighted, cta }: { tier: PlanTier; plan: Plan; saving?: number; featured?: boolean; highlighted?: boolean; cta?: ReactNode }) {
  const { fontScale } = useWindowDimensions()
  const price = charge(plan)
  const yearly = planInterval(plan) === 'Yearly'
  const promo = !!plan.promoPriceInPaise && plan.promoPriceInPaise < plan.priceInPaise
  const points = plan.highlights?.length ? plan.highlights.map(appWords) : [`Up to ${plan.maxModes} cards`]
  return (
    <View style={[styles.card, featured && styles.featured, highlighted && { borderColor: colors.purple, borderWidth: 2 }]}>
      <View style={styles.head}>
        <IconTile icon={ICON[tier]} size={46} gold={tier !== 'Free'} />
        <View style={{ flex: 1, minWidth: 100 * Math.min(fontScale, 1.4) }}>
          <Text variant="h2">{tier}</Text>
          <Text variant="caption">{TIER_TAGLINE[tier]}</Text>
        </View>
        {featured && (
          <Badge tone="gold" icon={Crown}>
            Most popular
          </Badge>
        )}
      </View>
      <View style={{ gap: 3 }}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
          <Text variant="display" weight="bold" size={32}>
            {price === 0 ? '₹0' : formatMoney(price, plan.currency)}
          </Text>
          {price > 0 && <Text variant="small">/{yearly ? 'year' : 'month'}</Text>}
        </View>
        <View style={styles.notes}>
          {promo && (
            <Text variant="caption" color={colors.textGold} weight="semibold">
              {plan.promoLabel ?? 'Offer'} ·{' '}
              <Text variant="caption" style={{ textDecorationLine: 'line-through' }}>
                {formatMoney(plan.priceInPaise, plan.currency)}
              </Text>
            </Text>
          )}
          {yearly && price > 0 && <Text variant="caption">≈ {formatMoney(Math.round(price / 12), plan.currency)}/month</Text>}
          {saving > 0 && <Badge tone="green">{`Save ${saving}%`}</Badge>}
          {price === 0 && <Text variant="caption">Free forever</Text>}
        </View>
      </View>
      {plan.description ? <Text variant="small">{appWords(plan.description)}</Text> : null}
      <View style={{ gap: 9 }}>
        {points.map((h) => (
          <View key={h} style={{ flexDirection: 'row', gap: 9 }}>
            <Check size={17} color={tier === 'Free' ? colors.purple : colors.goldDeep} style={{ marginTop: 1 }} />
            <Text variant="small" color={colors.text} style={{ flex: 1 }}>
              {h}
            </Text>
          </View>
        ))}
      </View>
      {cta}
    </View>
  )
}

const styles = StyleSheet.create({
  card: { gap: 15, padding: 18, borderRadius: radius.xl, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, ...shadow.sm },
  featured: { borderColor: '#e4cf9c', ...shadow.md },
  // The badge moves to its own line when the text needs the room.
  head: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 12, rowGap: 9 },
  notes: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 9 },
})
