import { useState } from 'react'
import { Pencil, Plus } from 'lucide-react'
import { adminApi } from '../../api/endpoints'
import { getErrorMessage, getFieldErrors } from '../../api/client'
import { useAsync } from '../../hooks/useAsync'
import type { AdminPlanRequest } from '../../types/admin'
import { Button } from '../../components/ui/Button'
import { Badge, ErrorState } from '../../components/ui/Feedback'
import { PageSkeleton } from '../../components/ui/PageSkeleton'
import { SelectField, TextArea, TextField } from '../../components/ui/Field'
import { Modal, Toggle } from '../../components/ui/Surface'
import { useToast } from '../../components/ui/Toast'
import { PremiumBadge } from '../../components/templates/PremiumBadge'
import styles from './Admin.module.scss'

const empty: AdminPlanRequest = {
  code: '',
  name: '',
  description: '',
  price: 0,
  promoPrice: null,
  promoLabel: null,
  currency: 'INR',
  billingInterval: 'Monthly',
  durationDays: 30,
  tier: 'Pro',
  maxModes: 10,
  maxBusinesses: 1,
  features: [],
  highlights: [],
  isActive: true,
  isFeatured: false,
  sortOrder: 10,
}

const money = (v: number, c: string) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: c }).format(v)

/** Plans, prices (decimal rupees, stored as exact paise), limits and entitlements — all editable, nothing hard-coded. */
export default function AdminPlans() {
  const toast = useToast()
  const plans = useAsync(() => adminApi.plans())
  const features = useAsync(() => adminApi.features())
  const [editing, setEditing] = useState<{ id: number | null; form: AdminPlanRequest } | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)

  if (plans.error) return <ErrorState message={plans.error} onRetry={plans.reload} />
  if (!plans.data) return <PageSkeleton shape="list" label="Loading plans…" header={false} />
  const list = plans.data
  const set = (patch: Partial<AdminPlanRequest>) => setEditing((e) => (e ? { ...e, form: { ...e.form, ...patch } } : e))

  async function save() {
    if (!editing) return
    setSaving(true)
    setErrors({})
    try {
      const body = { ...editing.form, highlights: editing.form.highlights.filter((h) => h.trim()) }
      const saved = editing.id ? await adminApi.updatePlan(editing.id, body) : await adminApi.createPlan(body)
      plans.setData(editing.id ? list.map((p) => (p.id === saved.id ? saved : p)) : [...list, saved])
      toast.success('Plan saved. New prices apply to the next checkout.')
      setEditing(null)
    } catch (e) {
      setErrors(getFieldErrors(e))
      toast.error(getErrorMessage(e))
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className={styles.panel}>
      <div className={styles.panelHead}>
        <h2>Subscription plans</h2>
        <Button size="sm" icon={<Plus />} onClick={() => setEditing({ id: null, form: empty })}>
          New plan
        </Button>
      </div>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Plan</th>
              <th>Tier</th>
              <th>Price</th>
              <th>Limits</th>
              <th>Subscribers</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id}>
                <td>
                  <strong>{p.name}</strong>
                  <div className={styles.mono}>{p.code}</div>
                </td>
                <td>
                  <PremiumBadge tier={p.tier} size="sm" />
                </td>
                <td>
                  {p.price === 0 ? 'Free' : money(p.price, p.currency)}
                  {p.promoPrice != null && <div className={styles.promo}>Promo {money(p.promoPrice, p.currency)}</div>}
                  <div className={styles.muted}>{p.billingInterval === 'None' ? '—' : `${p.billingInterval} · ${p.durationDays} days`}</div>
                </td>
                <td>
                  {p.maxModes} modes · {p.maxBusinesses} businesses
                  <div className={styles.muted}>{p.features.length} features</div>
                </td>
                <td>{p.activeSubscribers}</td>
                <td>
                  {p.isActive ? <Badge tone="green">Active</Badge> : <Badge tone="gray">Inactive</Badge>} {p.isFeatured && <Badge tone="gold">Featured</Badge>}
                </td>
                <td>
                  <Button size="sm" variant="ghost" icon={<Pencil />} onClick={() => setEditing({ id: p.id, form: { ...p } })} aria-label={`Edit ${p.name}`} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={!!editing}
        title={editing?.id ? 'Edit plan' : 'New plan'}
        size="lg"
        onClose={() => setEditing(null)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button loading={saving} onClick={() => void save()}>
              Save plan
            </Button>
          </>
        }
      >
        {editing && (
          <div className={styles.form}>
            <div className={styles.formRow}>
              <TextField label="Code" value={editing.form.code} disabled={!!editing.id} onChange={(e) => set({ code: e.target.value })} error={errors.code} />
              <TextField label="Name" value={editing.form.name} onChange={(e) => set({ name: e.target.value })} error={errors.name} />
            </div>
            <TextArea label="Description" value={editing.form.description} onChange={(e) => set({ description: e.target.value })} rows={2} />
            <div className={styles.formRow}>
              <TextField label="Price (₹)" type="number" min={0} step="0.01" value={String(editing.form.price)} onChange={(e) => set({ price: Number(e.target.value) })} error={errors.price} />
              <TextField label="Promo price (₹)" type="number" min={0} step="0.01" value={editing.form.promoPrice == null ? '' : String(editing.form.promoPrice)} onChange={(e) => set({ promoPrice: e.target.value === '' ? null : Number(e.target.value) })} />
              <TextField label="Promo label" value={editing.form.promoLabel ?? ''} onChange={(e) => set({ promoLabel: e.target.value || null })} />
            </div>
            <div className={styles.formRow}>
              <SelectField label="Tier" value={editing.form.tier} onChange={(e) => set({ tier: e.target.value as AdminPlanRequest['tier'] })} options={['Free', 'Pro', 'Business'].map((v) => ({ value: v, label: v }))} />
              <SelectField
                label="Billing"
                value={editing.form.billingInterval}
                onChange={(e) => {
                  const v = e.target.value as AdminPlanRequest['billingInterval']
                  set({ billingInterval: v, durationDays: v === 'Yearly' ? 365 : v === 'Monthly' ? 30 : 0 })
                }}
                options={[
                  { value: 'Monthly', label: 'Monthly' },
                  { value: 'Yearly', label: 'Yearly' },
                  { value: 'None', label: 'Free (no billing)' },
                ]}
              />
              <TextField label="Duration (days)" type="number" min={0} value={String(editing.form.durationDays)} onChange={(e) => set({ durationDays: Number(e.target.value) })} />
            </div>
            <div className={styles.formRow}>
              <TextField label="Max profile modes" type="number" min={1} value={String(editing.form.maxModes)} onChange={(e) => set({ maxModes: Number(e.target.value) })} />
              <TextField label="Max business profiles" type="number" min={1} value={String(editing.form.maxBusinesses)} onChange={(e) => set({ maxBusinesses: Number(e.target.value) })} />
              <TextField label="Sort order" type="number" value={String(editing.form.sortOrder)} onChange={(e) => set({ sortOrder: Number(e.target.value) })} />
            </div>
            <fieldset className={styles.features}>
              <legend>Entitlements</legend>
              {(features.data ?? []).map((f) => (
                <label key={f.key}>
                  <input
                    type="checkbox"
                    checked={editing.form.features.includes(f.key)}
                    onChange={(e) => set({ features: e.target.checked ? [...editing.form.features, f.key] : editing.form.features.filter((k) => k !== f.key) })}
                  />
                  {f.label}
                </label>
              ))}
            </fieldset>
            <TextArea label="Pricing-page highlights (one per line)" value={editing.form.highlights.join('\n')} onChange={(e) => set({ highlights: e.target.value.split('\n') })} rows={5} />
            <div className={styles.toggleRow}>
              <span>Active (available for purchase)</span>
              <Toggle label="Active" checked={editing.form.isActive} onChange={(v) => set({ isActive: v })} />
            </div>
            <div className={styles.toggleRow}>
              <span>Highlight as “Most popular”</span>
              <Toggle label="Featured" checked={editing.form.isFeatured} onChange={(v) => set({ isFeatured: v })} />
            </div>
          </div>
        )}
      </Modal>
    </section>
  )
}
