import { useState } from 'react'
import { View } from 'react-native'
import { adminApi } from '@/api/endpoints'
import { getErrorMessage, getFieldErrors } from '@/api/client'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Checkbox, ToggleRow } from '@/components/ui/Controls'
import { Badge, ErrorState, Loader, SkeletonList } from '@/components/ui/Feedback'
import { FieldShell, SelectField, TextArea, TextField } from '@/components/ui/Field'
import { Plus } from '@/components/ui/icons'
import { Notice } from '@/components/ui/Notice'
import { Screen } from '@/components/ui/Screen'
import { Sheet } from '@/components/ui/Sheet'
import { Text } from '@/components/ui/Text'
import { useUi } from '@/context/UiContext'
import { PlanBadge } from '@/features/templates/PlanBadge'
import { useAsync } from '@/hooks/useAsync'
import { useDiscard } from '@/hooks/useDiscard'
import { useFieldErrors } from '@/hooks/useFieldErrors'
import { useSheetItem } from '@/hooks/useSheetItem'
import { facts, formatMoney, plural } from '@/lib/format'
import { durationFor, toPlanForm, toPlanPayload, validatePlanForm, type PlanForm } from '@/lib/forms/adminForms'
import { colors } from '@/theme'
import type { AdminPlan, FeatureOption } from '@/types/admin'
import type { BillingInterval, PlanTier } from '@/types/api'

const money = (rupees: number, currency: string) => formatMoney(Math.round(rupees * 100), currency)
const TIERS: { value: PlanTier; label: string }[] = [
  { value: 'Free', label: 'Free' },
  { value: 'Pro', label: 'Pro' },
  { value: 'Business', label: 'Business' },
]
const BILLING: { value: BillingInterval; label: string }[] = [
  { value: 'Monthly', label: 'Monthly' },
  { value: 'Yearly', label: 'Yearly' },
  { value: 'None', label: 'Free (no billing)' },
]

/** Plans, prices, limits and what each one unlocks. */
export function AdminPlansScreen() {
  const ui = useUi()
  const plans = useAsync(() => adminApi.plans())
  const features = useAsync(() => adminApi.features())
  const sheet = useSheetItem<AdminPlan | 'new'>()
  return (
    <Screen
      title="Plans"
      subtitle="Prices, limits and features"
      back="/admin"
      onRefresh={plans.reload}
      actions={
        <Button size="sm" icon={Plus} accessibilityLabel="New plan" onPress={() => sheet.show('new')}>
          New
        </Button>
      }
    >
      {!plans.data ? (
        plans.error ? (
          <ErrorState message={plans.error} onRetry={() => void plans.reload()} />
        ) : (
          <SkeletonList rows={4} height={130} />
        )
      ) : (
        plans.data.map((p) => (
          <Card key={p.id} tone={p.isFeatured ? 'gold' : 'plain'} onPress={() => sheet.show(p)} accessibilityLabel={`Edit ${p.name}`} style={{ gap: 6 }}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Text variant="label" size={16} weight="semibold">
                  {p.name}
                </Text>
                <Text variant="caption">{p.code}</Text>
              </View>
              <PlanBadge tier={p.tier} />
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 8 }}>
              <Text variant="h3">{p.price === 0 ? 'Free' : money(p.price, p.currency)}</Text>
              {p.promoPrice != null && (
                <Text variant="label" color={colors.textGold}>
                  Promo {money(p.promoPrice, p.currency)}
                </Text>
              )}
              {p.billingInterval !== 'None' && (
                <Text variant="caption">
                  {p.billingInterval} · {p.durationDays} days
                </Text>
              )}
            </View>
            <Text variant="small">
              {facts(plural(p.maxModes, 'mode'), plural(p.maxBusinesses, 'business', 'businesses'), plural(p.features.length, 'feature'), plural(p.activeSubscribers, 'subscriber'))}
            </Text>
            <View style={{ flexDirection: 'row', gap: 6, marginTop: 3 }}>
              <Badge tone={p.isActive ? 'green' : 'gray'}>{p.isActive ? 'Active' : 'Inactive'}</Badge>
              {p.isFeatured && <Badge tone="gold">Featured</Badge>}
            </View>
          </Card>
        ))
      )}
      {sheet.item && (
        <PlanSheet
          key={sheet.key}
          open={sheet.open}
          plan={sheet.item === 'new' ? null : sheet.item}
          features={features.data}
          featuresError={features.error}
          onClose={sheet.hide}
          onSaved={(saved) => {
            plans.setData((list) => (list?.some((p) => p.id === saved.id) ? list.map((p) => (p.id === saved.id ? saved : p)) : [...(list ?? []), saved]))
            sheet.hide()
            ui.toast.success('Plan saved. New prices apply to the next checkout.')
          }}
        />
      )}
    </Screen>
  )
}

function PlanSheet({ open, plan, features, featuresError, onClose, onSaved }: { open: boolean; plan: AdminPlan | null; features: FeatureOption[] | undefined; featuresError: string | null; onClose: () => void; onSaved: (p: AdminPlan) => void }) {
  const [form, setForm] = useState(() => toPlanForm(plan))
  const [saved] = useState(() => JSON.stringify(form))
  const { errors, setErrors, check, edited } = useFieldErrors()
  const [problem, setProblem] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const set = (patch: Partial<PlanForm>) => {
    setForm((f) => ({ ...f, ...patch }))
    edited(...Object.keys(patch))
  }
  const close = useDiscard(!saving && JSON.stringify(form) !== saved, onClose)

  async function save() {
    setProblem(null)
    if (!check(validatePlanForm(form))) return
    setSaving(true)
    try {
      const body = toPlanPayload(form)
      onSaved(plan ? await adminApi.updatePlan(plan.id, body) : await adminApi.createPlan(body))
    } catch (e) {
      setErrors(getFieldErrors(e))
      setProblem(getErrorMessage(e))
      setSaving(false)
    }
  }

  return (
    <Sheet
      open={open}
      size="full"
      onClose={close}
      dismissable={!saving}
      title={plan ? `Edit ${plan.name}` : 'New plan'}
      footer={
        <Button style={{ flex: 1 }} loading={saving} onPress={() => void save()}>
          Save plan
        </Button>
      }
    >
      <Notice text={problem} />
      <TextField label="Code" required editable={!plan} autoCapitalize="none" autoCorrect={false} hint={plan ? 'The code can’t be changed.' : undefined} value={form.code} error={errors.code} onChangeText={(code) => set({ code })} />
      <TextField label="Name" required value={form.name} error={errors.name} onChangeText={(name) => set({ name })} />
      <TextArea label="Description" rows={2} value={form.description} error={errors.description} onChangeText={(description) => set({ description })} />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <TextField label="Price (₹)" keyboardType="decimal-pad" style={{ flex: 1 }} value={form.price} error={errors.price} onChangeText={(price) => set({ price })} />
        <TextField label="Promo price (₹)" keyboardType="decimal-pad" placeholder="None" style={{ flex: 1 }} value={form.promoPrice} error={errors.promoPrice} onChangeText={(promoPrice) => set({ promoPrice })} />
      </View>
      <TextField label="Promo label" value={form.promoLabel ?? ''} onChangeText={(promoLabel) => set({ promoLabel })} />
      <SelectField label="Tier" value={form.tier} options={TIERS} onChange={(tier) => set({ tier })} />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <SelectField label="Billing" style={{ flex: 1.3 }} value={form.billingInterval} options={BILLING} onChange={(billingInterval) => set({ billingInterval, durationDays: durationFor(billingInterval) })} />
        <TextField label="Days" keyboardType="number-pad" style={{ flex: 1 }} value={form.durationDays} error={errors.durationDays} onChangeText={(durationDays) => set({ durationDays })} />
      </View>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <TextField label="Max modes" keyboardType="number-pad" style={{ flex: 1 }} value={form.maxModes} error={errors.maxModes} onChangeText={(maxModes) => set({ maxModes })} />
        <TextField label="Max businesses" keyboardType="number-pad" style={{ flex: 1 }} value={form.maxBusinesses} error={errors.maxBusinesses} onChangeText={(maxBusinesses) => set({ maxBusinesses })} />
        <TextField label="Order" keyboardType="number-pad" style={{ flex: 0.8 }} value={form.sortOrder} error={errors.sortOrder} onChangeText={(sortOrder) => set({ sortOrder })} />
      </View>
      <FieldShell label="What it unlocks" error={featuresError}>
        {features ? (
          <View style={{ gap: 4 }}>
            {features.map((f) => (
              <Checkbox key={f.key} label={f.label} checked={form.features.includes(f.key)} onChange={(on) => set({ features: on ? [...form.features, f.key] : form.features.filter((k) => k !== f.key) })} />
            ))}
          </View>
        ) : (
          !featuresError && <Loader />
        )}
      </FieldShell>
      <TextArea label="Pricing-page highlights" hint="One per line." rows={5} value={form.highlights} onChangeText={(highlights) => set({ highlights })} />
      <View>
        <ToggleRow title="Active" text="Available for purchase." checked={form.isActive} onChange={(isActive) => set({ isActive })} last={false} />
        <ToggleRow title="Featured" text="Highlighted as “Most popular”." checked={form.isFeatured} onChange={(isFeatured) => set({ isFeatured })} />
      </View>
    </Sheet>
  )
}
