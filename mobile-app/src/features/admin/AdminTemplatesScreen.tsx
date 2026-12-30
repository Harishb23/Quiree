import { useState } from 'react'
import { View } from 'react-native'
import { adminApi } from '@/api/endpoints'
import { getErrorMessage, getFieldErrors } from '@/api/client'
import { Button, IconButton } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ToggleRow } from '@/components/ui/Controls'
import { Badge, ErrorState, SkeletonList } from '@/components/ui/Feedback'
import { SelectField, TextArea, TextField } from '@/components/ui/Field'
import { Archive, ArrowDown, ArrowUp, Ellipsis, ImagePlus, Pencil, Plus, RotateCcw } from '@/components/ui/icons'
import { useImagePicker } from '@/components/ui/ImageField'
import { Notice } from '@/components/ui/Notice'
import { Screen } from '@/components/ui/Screen'
import { Sheet } from '@/components/ui/Sheet'
import { Text } from '@/components/ui/Text'
import { useUi } from '@/context/UiContext'
import { CATEGORY_LABELS } from '@/features/templates/filters'
import { PlanBadge } from '@/features/templates/PlanBadge'
import { useAsync } from '@/hooks/useAsync'
import { useDiscard } from '@/hooks/useDiscard'
import { useFieldErrors } from '@/hooks/useFieldErrors'
import { useSheetItem } from '@/hooks/useSheetItem'
import { facts, plural } from '@/lib/format'
import { toTemplateForm, toTemplatePayload, validateTemplateForm, type TemplateForm } from '@/lib/forms/adminForms'
import type { AdminTemplate } from '@/types/admin'
import type { PlanTier, TemplateCategory } from '@/types/api'

const AUDIENCES: { value: 'Personal' | 'Business'; label: string }[] = [
  { value: 'Personal', label: 'Personal profiles' },
  { value: 'Business', label: 'Business storefronts' },
]
const PLANS: { value: PlanTier; label: string }[] = [
  { value: 'Free', label: 'Free (everyone)' },
  { value: 'Pro', label: 'Pro & Business' },
  { value: 'Business', label: 'Business only' },
]

/** The designs on offer: names, order, plan and whether they are shown. */
export function AdminTemplatesScreen() {
  const ui = useUi()
  const pick = useImagePicker()
  const list = useAsync(() => adminApi.templates())
  const sheet = useSheetItem<AdminTemplate | 'new'>()
  const [busy, setBusy] = useState<number | null>(null)
  const items = list.data ?? []
  const replace = (t: AdminTemplate) => list.setData((prev) => (prev?.some((x) => x.id === t.id) ? prev.map((x) => (x.id === t.id ? t : x)) : [...(prev ?? []), t]))

  async function act(t: AdminTemplate, action: () => Promise<AdminTemplate>, message: string) {
    setBusy(t.id)
    try {
      replace(await action())
      ui.toast.success(message)
    } catch (e) {
      ui.toast.error(getErrorMessage(e))
    } finally {
      setBusy(null)
    }
  }

  async function move(index: number, delta: number) {
    const next = [...items]
    next.splice(index + delta, 0, ...next.splice(index, 1))
    list.setData(next.map((t, i) => ({ ...t, sortOrder: i + 1 })))
    try {
      await adminApi.reorderTemplates(next.map((t) => t.id))
    } catch (e) {
      ui.toast.error(getErrorMessage(e))
      void list.reload()
    }
  }

  async function menu(t: AdminTemplate) {
    const action = await ui.choose({
      title: t.name,
      choices: [
        { value: 'edit', label: 'Edit details', icon: Pencil },
        { value: 'picture', label: 'Upload preview picture', icon: ImagePlus },
        t.isArchived ? { value: 'restore', label: 'Restore', icon: RotateCcw } : { value: 'archive', label: 'Archive', hint: 'Profiles already using it keep working', icon: Archive },
      ],
    })
    if (action === 'edit') sheet.show(t)
    if (action === 'archive') await act(t, () => adminApi.archiveTemplate(t.id), 'Template archived. Profiles already using it keep working.')
    if (action === 'restore') await act(t, () => adminApi.restoreTemplate(t.id), 'Template restored.')
    if (action === 'picture') {
      const files = await pick({ title: 'Preview picture' })
      if (files !== 'remove' && files[0]) await act(t, () => adminApi.uploadTemplatePreview(t.id, files[0]!), 'Preview image uploaded.')
    }
  }

  return (
    <Screen
      title="Templates"
      subtitle={list.data ? plural(items.length, 'template') : undefined}
      back="/admin"
      onRefresh={list.reload}
      actions={
        <Button size="sm" icon={Plus} accessibilityLabel="New template" onPress={() => sheet.show('new')}>
          New
        </Button>
      }
    >
      {!list.data ? (
        list.error ? (
          <ErrorState message={list.error} onRetry={() => void list.reload()} />
        ) : (
          <SkeletonList rows={5} height={110} />
        )
      ) : (
        items.map((t, i) => (
          <Card key={t.id} padded={false} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 11, paddingLeft: 5, paddingRight: 3, opacity: t.isArchived || busy === t.id ? 0.6 : 1 }}>
            <View>
              <IconButton icon={ArrowUp} label={`Move ${t.name} up`} size={36} iconSize={18} disabled={i === 0} onPress={() => void move(i, -1)} />
              <IconButton icon={ArrowDown} label={`Move ${t.name} down`} size={36} iconSize={18} disabled={i === items.length - 1} onPress={() => void move(i, 1)} />
            </View>
            <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
              <Text variant="label" size={15.5} weight="semibold" numberOfLines={1}>
                {t.name}
              </Text>
              <Text variant="caption">
                {facts(CATEGORY_LABELS[t.category] ?? t.category, `for ${t.audience.toLowerCase()} accounts`, `used by ${t.usageCount}`)}
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                <PlanBadge tier={t.requiredTier} />
                <Badge tone={t.isArchived ? 'gray' : t.isActive ? 'green' : 'amber'}>{t.isArchived ? 'Archived' : t.isActive ? 'Active' : 'Hidden'}</Badge>
              </View>
              {!t.hasRenderer && <Text variant="caption">No design exists for this key yet.</Text>}
            </View>
            <IconButton icon={Ellipsis} label={`More actions for ${t.name}`} disabled={busy === t.id} onPress={() => void menu(t)} />
          </Card>
        ))
      )}
      {sheet.item && (
        <TemplateSheet
          key={sheet.key}
          open={sheet.open}
          template={sheet.item === 'new' ? null : sheet.item}
          onClose={sheet.hide}
          onSaved={(t) => {
            replace(t)
            sheet.hide()
            ui.toast.success('Template saved.')
          }}
        />
      )}
    </Screen>
  )
}

function TemplateSheet({ open, template, onClose, onSaved }: { open: boolean; template: AdminTemplate | null; onClose: () => void; onSaved: (t: AdminTemplate) => void }) {
  const [form, setForm] = useState(() => toTemplateForm(template))
  const [saved] = useState(() => JSON.stringify(form))
  const { errors, setErrors, check, edited } = useFieldErrors()
  const [problem, setProblem] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const set = (patch: Partial<TemplateForm>) => {
    setForm((f) => ({ ...f, ...patch }))
    edited(...Object.keys(patch))
  }
  const close = useDiscard(!saving && JSON.stringify(form) !== saved, onClose)

  async function save() {
    setProblem(null)
    if (!check(validateTemplateForm(form))) return
    setSaving(true)
    try {
      const body = toTemplatePayload(form)
      onSaved(template ? await adminApi.updateTemplate(template.id, body) : await adminApi.createTemplate(body))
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
      title={template ? `Edit ${template.name}` : 'New template'}
      footer={
        <Button style={{ flex: 1 }} loading={saving} onPress={() => void save()}>
          Save
        </Button>
      }
    >
      <Notice text={problem} />
      <TextField label="Key" required editable={!template} autoCapitalize="none" autoCorrect={false} hint="Must match a design built into the website and app; it can’t change later." value={form.key} error={errors.key} onChangeText={(key) => set({ key })} />
      <TextField label="Name" required value={form.name} error={errors.name} onChangeText={(name) => set({ name })} />
      <TextArea label="Description" rows={3} maxLength={300} value={form.description} error={errors.description} onChangeText={(description) => set({ description })} />
      <SelectField label="Category" value={form.category} options={(Object.entries(CATEGORY_LABELS) as [TemplateCategory, string][]).map(([value, label]) => ({ value, label }))} onChange={(category) => set({ category })} />
      <SelectField label="Audience" value={form.audience} options={AUDIENCES} onChange={(audience) => set({ audience, ...(audience === 'Business' ? { requiredTier: 'Business' as const } : {}) })} />
      <SelectField label="Eligible plans" value={form.requiredTier} options={PLANS} onChange={(requiredTier) => set({ requiredTier })} />
      <TextArea label="Features" hint="One per line." rows={4} value={form.features} onChangeText={(features) => set({ features })} />
      <ToggleRow title="Visible in the gallery" checked={form.isActive} onChange={(isActive) => set({ isActive })} />
    </Sheet>
  )
}
