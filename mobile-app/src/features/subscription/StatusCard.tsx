import type { ReactNode } from 'react'
import { StyleSheet, useWindowDimensions, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { Badge } from '@/components/ui/Feedback'
import { CalendarDays, CircleAlert, Crown, ShieldCheck, Sparkles } from '@/components/ui/icons'
import { Text } from '@/components/ui/Text'
import { tierOf } from '@/lib/entitlements'
import { formatDate, plural } from '@/lib/format'
import { colors, gradients, radius, shadow } from '@/theme'
import type { DisplayStatus, SubscriptionStatusInfo } from '@/types/api'

const TONE = { Free: 'gray', Pending: 'amber', Active: 'green', Expired: 'amber', Cancelled: 'violet', PaymentFailed: 'red', Suspended: 'red' } as const satisfies Record<DisplayStatus, string>
const LABEL: Record<DisplayStatus, string> = { Free: 'Free', Pending: 'Payment pending', Active: 'Active', Expired: 'Expired', Cancelled: 'Cancelled', PaymentFailed: 'Payment failed', Suspended: 'Suspended' }

/** The plan in use, when it ends and anything that needs attention. */
export function StatusCard({ status, action }: { status: SubscriptionStatusInfo; action?: ReactNode }) {
  const { fontScale } = useWindowDimensions()
  const e = status.entitlements
  const display: DisplayStatus = status.displayStatus ?? (e.isPaid ? 'Active' : 'Free')
  const tier = tierOf(e)
  const businesses = e.maxBusinesses ?? 1
  const notes: string[] = []
  if (e.inGracePeriod && status.graceEndsAt) notes.push(`Your plan has ended. Premium features stay on until ${formatDate(status.graceEndsAt)} — renew to keep them.`)
  if (display === 'Cancelled' && status.expiresAt) notes.push(`Cancelled — you keep ${e.planName} until ${formatDate(status.expiresAt)}. It won’t renew.`)
  if (display === 'PaymentFailed') notes.push('Your last payment didn’t go through. No money was taken for a failed payment; you can try again below.')
  if (display === 'Suspended') notes.push('This subscription has been suspended by our team. Please contact support.')
  if (status.upcomingPlanName && status.upcomingStartsAt) notes.push(`Next: ${status.upcomingPlanName} from ${formatDate(status.upcomingStartsAt)}`)

  return (
    <LinearGradient colors={gradients.night} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
      <View style={styles.head}>
        <View style={styles.icon}>{e.isPaid ? <Crown size={23} color={colors.gold} /> : <Sparkles size={23} color={colors.gold} />}</View>
        <View style={{ flex: 1, minWidth: 110 * Math.min(fontScale, 1.4) }}>
          <Text variant="caption" color="#d9cbee">
            Current plan
          </Text>
          <Text variant="h1" color={colors.white} numberOfLines={2}>
            {e.planName}
          </Text>
        </View>
        <Badge tone={TONE[display]}>{LABEL[display]}</Badge>
      </View>
      <Text variant="small" color="#e6dbf5">
        {plural(e.maxModes, 'card')} · {plural(businesses, 'business page')} · {tier === 'Free' ? 'Free designs' : tier === 'Pro' ? 'Premium personal designs' : 'All designs incl. business'}
      </Text>
      {notes.map((n) => (
        <View key={n} style={styles.note}>
          <CircleAlert size={16} color={colors.gold} style={{ marginTop: 1 }} />
          <Text variant="small" color={colors.white} style={{ flex: 1 }}>
            {n}
          </Text>
        </View>
      ))}
      {(status.renewalDate || status.daysRemaining != null) && (
        <View style={styles.facts}>
          {status.renewalDate && (
            <View style={styles.fact}>
              <CalendarDays size={18} color={colors.gold} />
              <View>
                <Text variant="caption" color="#d9cbee">
                  {display === 'Cancelled' ? 'Access until' : 'Renew by'}
                </Text>
                <Text variant="label" weight="semibold" color={colors.white}>
                  {formatDate(status.renewalDate)}
                </Text>
              </View>
            </View>
          )}
          {status.daysRemaining != null && (
            <View style={styles.fact}>
              <ShieldCheck size={18} color={colors.gold} />
              <View>
                <Text variant="caption" color="#d9cbee">
                  Days left
                </Text>
                <Text variant="label" weight="semibold" color={colors.white}>
                  {status.daysRemaining}
                </Text>
              </View>
            </View>
          )}
        </View>
      )}
      {action}
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  card: { gap: 13, padding: 18, borderRadius: radius.xl, ...shadow.md },
  // The badge moves to its own line when the text needs the room.
  head: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 12, rowGap: 9 },
  icon: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.12)' },
  note: { flexDirection: 'row', gap: 9, padding: 11, borderRadius: radius.md, backgroundColor: 'rgba(255,255,255,0.1)' },
  facts: { flexDirection: 'row', gap: 10 },
  fact: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 11, borderRadius: radius.md, backgroundColor: 'rgba(255,255,255,0.1)' },
})
