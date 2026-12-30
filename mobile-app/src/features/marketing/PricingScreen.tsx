import { useMemo, useState } from 'react'
import { View } from 'react-native'
import { router } from 'expo-router'
import { subscriptionApi } from '@/api/endpoints'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Segmented } from '@/components/ui/Controls'
import { ErrorState, SkeletonList } from '@/components/ui/Feedback'
import { ShieldCheck } from '@/components/ui/icons'
import { Text } from '@/components/ui/Text'
import { pricingFaq } from '@/content/siteContent'
import { useAuth } from '@/context/AuthContext'
import { PlanCard } from '@/features/subscription/PlanCard'
import { PlanComparison } from '@/features/subscription/PlanComparison'
import { useAsync } from '@/hooks/useAsync'
import { accountBase, areaOf } from '@/lib/accounts'
import { groupPlans, planFor, yearlySaving } from '@/lib/plans'
import { colors } from '@/theme'
import { CallToAction, Faq, InfoPage, Section } from './parts'

/** Prices always come from the server, never from the app. */
export function PricingScreen() {
  const { user } = useAuth()
  const { data, error, reload } = useAsync(() => subscriptionApi.plans())
  const [interval, setInterval] = useState<'Monthly' | 'Yearly'>('Monthly')
  const groups = useMemo(() => groupPlans(data ?? []), [data])
  const saving = Math.max(0, ...groups.map(yearlySaving))
  const customer = user && areaOf(user) !== 'admin'
  return (
    <InfoPage name="Plans and prices" title="Simple, transparent pricing" intro="Start free. Upgrade for more cards and every premium design. Your QR code never changes.">
      {!data ? (
        error ? (
          <ErrorState message={error} onRetry={() => void reload()} />
        ) : (
          <SkeletonList rows={3} height={260} />
        )
      ) : (
        <View style={{ gap: 16 }}>
          <Segmented
            value={interval}
            onChange={setInterval}
            options={[
              { value: 'Monthly', label: 'Monthly' },
              { value: 'Yearly', label: 'Yearly', badge: saving > 0 ? `Save up to ${saving}%` : undefined },
            ]}
          />
          {groups.map((g) => {
            const plan = planFor(g, interval)
            if (!plan) return null
            const go = customer ? `${accountBase(user.accountType)}/subscription?plan=${g.tier.toLowerCase()}` : g.tier === 'Business' ? '/register?type=business' : '/register'
            return (
              <PlanCard
                key={g.tier}
                tier={g.tier}
                plan={plan}
                featured={g.featured}
                saving={interval === 'Yearly' ? yearlySaving(g) : 0}
                cta={
                  user && !customer ? undefined : (
                    <Button variant={g.tier === 'Free' ? 'secondary' : 'premium'} onPress={() => router.push(go as never)}>
                      {customer ? 'See in my account' : g.tier === 'Free' ? 'Start free' : `Get started with ${g.tier}`}
                    </Button>
                  )
                }
              />
            )
          })}
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8 }}>
            <ShieldCheck size={16} color={colors.success} />
            <Text variant="caption" style={{ flexShrink: 1 }}>
              Secure payments by Razorpay. Plans activate after our server has verified them.
            </Text>
          </View>
          <Card>
            <PlanComparison groups={groups} />
          </Card>
        </View>
      )}
      <Section eyebrow="FAQ" title="Frequently asked questions">
        <Faq items={pricingFaq} />
      </Section>
      <CallToAction title="Start free today" text="No credit card required for the Free plan." />
    </InfoPage>
  )
}
