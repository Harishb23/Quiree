import { useState } from 'react'
import { Archive, ArrowDown, ArrowUp, ImagePlus, Pencil, Plus, RotateCcw, TriangleAlert } from 'lucide-react'
import { adminApi } from '../../api/endpoints'
import { getErrorMessage, getFieldErrors } from '../../api/client'
import { useAsync } from '../../hooks/useAsync'
import type { AdminTemplate, AdminTemplateRequest } from '../../types/admin'
import { Button } from '../../components/ui/Button'
import { Badge, ErrorState } from '../../components/ui/Feedback'
import { PageSkeleton } from '../../components/ui/PageSkeleton'
import { SelectField, TextArea, TextField } from '../../components/ui/Field'
import { Modal, Toggle } from '../../components/ui/Surface'
import { useToast } from '../../components/ui/Toast'
import { PremiumBadge } from '../../components/templates/PremiumBadge'
import { MARKETPLACE_FILTERS } from '../../components/templates/TemplateCategoryFilter'
import { ACCEPTED_IMAGES } from '../../lib/business'
import styles from './Admin.module.scss'

const empty: AdminTemplateRequest = {
  key: '',
  name: '',
  description: '',
  category: 'personal',
  audience: 'Personal',
  requiredTier: 'Free',
  features: [],
  previewImageUrl: null,
  isActive: true,
  sortOrder: 100,
}

export default function AdminTemplates() {
  const toast = useToast()
  const list = useAsync(() => adminApi.templates())
  const [editing, setEditing] = useState<{ id: number | null; form: AdminTemplateRequest } | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)

  if (list.error) return <ErrorState message={list.error} onRetry={list.reload} />
  if (!list.data) return <PageSkeleton shape="list" label="Loading templates…" header={false} />
  const items = list.data

  async function save() {
    if (!editing) return
    setSaving(true)
    setErrors({})
    try {
      const body = { ...editing.form, features: editing.form.features.filter(Boolean) }
      const saved = editing.id ? await adminApi.updateTemplate(editing.id, body) : await adminApi.createTemplate(body)
      list.setData(editing.id ? items.map((t) => (t.id === saved.id ? saved : t)) : [...items, saved])
      toast.success('Template saved.')
      setEditing(null)
    } catch (e) {
      setErrors(getFieldErrors(e))
      toast.error(getErrorMessage(e))
    } finally {
      setSaving(false)
    }
  }

  async function act(t: AdminTemplate, fn: () => Promise<AdminTemplate>, msg: string) {
    try {
      const updated = await fn()
      list.setData(items.map((x) => (x.id === updated.id ? updated : x)))
      toast.success(msg)
    } catch (e) {
      toast.error(getErrorMessage(e))
    }
    void t
  }

  async function move(index: number, delta: number) {
    const next = [...items]
    const [it] = next.splice(index, 1)
    next.splice(index + delta, 0, it!)
    list.setData(next.map((t, i) => ({ ...t, sortOrder: i + 1 })))
    try {
      await adminApi.reorderTemplates(next.map((t) => t.id))
    } catch (e) {
      toast.error(getErrorMessage(e))
      void list.reload()
    }
  }

  async function upload(t: AdminTemplate, file: File | undefined) {
    if (!file) return
    await act(t, () => adminApi.uploadTemplatePreview(t.id, file), 'Preview image uploaded.')
  }

  const set = (patch: Partial<AdminTemplateRequest>) => setEditing((e) => (e ? { ...e, form: { ...e.form, ...patch } } : e))

  return (
    <section className={styles.panel}>
      <div className={styles.panelHead}>
        <h2>Templates ({items.length})</h2>
        <Button size="sm" icon={<Plus />} onClick={() => setEditing({ id: null, form: empty })}>
          New template
        </Button>
      </div>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Order</th>
              <th>Template</th>
              <th>Category</th>
              <th>Plan</th>
              <th>In use</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {items.map((t, i) => (
              <tr key={t.id} className={t.isArchived ? styles.dim : undefined}>
                <td className={styles.order}>
                  <button type="button" disabled={i === 0} onClick={() => void move(i, -1)} aria-label="Move up">
                    <ArrowUp />
                  </button>
                  <button type="button" disabled={i === items.length - 1} onClick={() => void move(i, 1)} aria-label="Move down">
                    <ArrowDown />
                  </button>
                </td>
                <td>
                  <strong>{t.name}</strong>
                  <div className={styles.mono}>{t.key}</div>
                  {!t.hasRenderer && (
                    <div className={styles.warnText}>
                      <TriangleAlert size={13} /> No frontend design for this key yet
                    </div>
                  )}
                </td>
                <td>
                  {t.category}
                  <div className={styles.muted}>{t.audience}</div>
                </td>
                <td>
                  <PremiumBadge tier={t.requiredTier} size="sm" />
                </td>
                <td>{t.usageCount}</td>
                <td>{t.isArchived ? <Badge tone="gray">Archived</Badge> : t.isActive ? <Badge tone="green">Active</Badge> : <Badge tone="amber">Hidden</Badge>}</td>
                <td className={styles.rowActions}>
                  <Button size="sm" variant="ghost" icon={<Pencil />} onClick={() => setEditing({ id: t.id, form: { ...t } })} aria-label={`Edit ${t.name}`} />
                  <label className={styles.iconBtn} title="Upload preview image">
                    <ImagePlus />
                    <input type="file" accept={ACCEPTED_IMAGES} hidden onChange={(e) => void upload(t, e.target.files?.[0])} />
                  </label>
                  {t.isArchived ? (
                    <Button size="sm" variant="ghost" icon={<RotateCcw />} onClick={() => void act(t, () => adminApi.restoreTemplate(t.id), 'Template restored.')} aria-label="Restore" />
                  ) : (
                    <Button size="sm" variant="ghost" icon={<Archive />} onClick={() => void act(t, () => adminApi.archiveTemplate(t.id), 'Template archived. Profiles already using it keep working.')} aria-label="Archive" />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={!!editing}
        title={editing?.id ? 'Edit template' : 'New template'}
        onClose={() => setEditing(null)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button loading={saving} onClick={() => void save()}>
              Save
            </Button>
          </>
        }
      >
        {editing && (
          <div className={styles.form}>
            <TextField label="Key" value={editing.form.key} disabled={!!editing.id} onChange={(e) => set({ key: e.target.value })} error={errors.key} hint="Must match a design in the frontend registry; can't change later." />
            <TextField label="Name" value={editing.form.name} onChange={(e) => set({ name: e.target.value })} error={errors.name} />
            <TextArea label="Description" value={editing.form.description} onChange={(e) => set({ description: e.target.value })} rows={2} maxLength={300} />
            <div className={styles.formRow}>
              <SelectField
                label="Category"
                value={editing.form.category}
                onChange={(e) => set({ category: e.target.value as AdminTemplateRequest['category'] })}
                options={MARKETPLACE_FILTERS.filter((f) => !['all', 'free', 'premium'].includes(f.value)).map((f) => ({ value: f.value, label: f.label }))}
              />
              <SelectField
                label="Audience"
                value={editing.form.audience}
                onChange={(e) => set({ audience: e.target.value as 'Personal' | 'Business', ...(e.target.value === 'Business' ? { requiredTier: 'Business' as const } : {}) })}
                options={[
                  { value: 'Personal', label: 'Personal profiles' },
                  { value: 'Business', label: 'Business storefronts' },
                ]}
              />
              <SelectField
                label="Eligible plans"
                value={editing.form.requiredTier}
                onChange={(e) => set({ requiredTier: e.target.value as AdminTemplateRequest['requiredTier'] })}
                options={[
                  { value: 'Free', label: 'Free (everyone)' },
                  { value: 'Pro', label: 'Pro & Business' },
                  { value: 'Business', label: 'Business only' },
                ]}
              />
            </div>
            <TextArea label="Features (one per line)" value={editing.form.features.join('\n')} onChange={(e) => set({ features: e.target.value.split('\n') })} rows={4} />
            <div className={styles.toggleRow}>
              <span>Visible in marketplace</span>
              <Toggle label="Active" checked={editing.form.isActive} onChange={(v) => set({ isActive: v })} />
            </div>
          </div>
        )}
      </Modal>
    </section>
  )
}
