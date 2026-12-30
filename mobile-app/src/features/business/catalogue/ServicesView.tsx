import { useState, type ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { businessCatalogApi } from '@/api/businessApi'
import { getErrorMessage, getFieldErrors, type UploadFile } from '@/api/client'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ToggleRow } from '@/components/ui/Controls'
import { Badge, EmptyState, ErrorState, SkeletonList } from '@/components/ui/Feedback'
import { TextArea, TextField } from '@/components/ui/Field'
import { Clock, Plus, Star, Wrench } from '@/components/ui/icons'
import { ImageField } from '@/components/ui/ImageField'
import { Notice } from '@/components/ui/Notice'
import { Press } from '@/components/ui/Press'
import { Screen } from '@/components/ui/Screen'
import { Sheet } from '@/components/ui/Sheet'
import { Text } from '@/components/ui/Text'
import { useBusiness } from '@/context/BusinessContext'
import { useUi } from '@/context/UiContext'
import { useAsync, useReloadOnFocus } from '@/hooks/useAsync'
import { useDiscard } from '@/hooks/useDiscard'
import { useFieldErrors } from '@/hooks/useFieldErrors'
import { useSheetItem } from '@/hooks/useSheetItem'
import { formatDuration } from '@/lib/business'
import { servicePriceLabel, toServiceForm, toServicePayload, validateServiceForm, type ServiceForm } from '@/lib/forms/serviceForm'
import { colors } from '@/theme'
import type { BusinessServiceItem } from '@/types/business'
import { Badges, CardActions, Thumb } from './parts'

export function ServicesView({ tabs }: { tabs: ReactNode }) {
  const { business } = useBusiness()
  const ui = useUi()
  const services = useAsync(() => businessCatalogApi.services(business.id), [business.id])
  useReloadOnFocus(services.reload)
  const sheet = useSheetItem<BusinessServiceItem | 'new'>()
  const [busy, setBusy] = useState<string | null>(null)
  const list = services.data

  const replace = (s: BusinessServiceItem) => services.setData((prev) => (prev?.some((x) => x.id === s.id) ? prev.map((x) => (x.id === s.id ? s : x)) : [...(prev ?? []), s]))

  async function setAvailable(s: BusinessServiceItem, isAvailable: boolean) {
    setBusy(s.id)
    try {
      replace(await businessCatalogApi.updateService(business.id, s.id, { ...toServicePayload(toServiceForm(s)), isAvailable }))
      ui.toast.success(isAvailable ? `${s.name} is on your page now.` : `${s.name} is hidden now.`)
    } catch (e) {
      ui.toast.error(getErrorMessage(e))
    } finally {
      setBusy(null)
    }
  }

  async function remove(s: BusinessServiceItem) {
    if (!(await ui.confirm({ title: 'Delete service?', message: `${s.name} will be deleted for good. Customers no longer see it on your page.`, confirmLabel: 'Delete', danger: true }))) return
    setBusy(s.id)
    try {
      await businessCatalogApi.deleteService(business.id, s.id)
      services.setData((prev) => (prev ?? []).filter((x) => x.id !== s.id))
      ui.toast.success(`${s.name} deleted.`)
    } catch (e) {
      ui.toast.error(getErrorMessage(e))
    } finally {
      setBusy(null)
    }
  }

  return (
    <Screen
      inTabs
      title="Catalogue"
      subtitle="Repairs, appointments and more"
      toolbar={tabs}
      onRefresh={services.reload}
      actions={
        <Button size="sm" icon={Plus} accessibilityLabel="Add service" onPress={() => sheet.show('new')}>
          Add
        </Button>
      }
    >
      {!list ? (
        services.error ? (
          <ErrorState message={services.error} onRetry={() => void services.reload()} />
        ) : (
          <SkeletonList rows={3} height={140} />
        )
      ) : list.length === 0 ? (
        <EmptyState
          icon={Wrench}
          title="No services yet"
          text="For example: Haircut, Custom bouquets, Phone screen repair or Home delivery setup."
          action={
            <Button icon={Plus} onPress={() => sheet.show('new')}>
              Add service
            </Button>
          }
        />
      ) : (
        list.map((s) => (
          <Card key={s.id} tone={s.isFeatured ? 'gold' : 'plain'} style={{ gap: 12 }}>
            <Press onPress={() => sheet.show(s)} accessibilityLabel={`Edit ${s.name}`} scaleTo={0.985} style={styles.top}>
              <Thumb src={s.imageUrl} icon={Wrench} />
              <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
                <Text variant="label" size={15.5} weight="semibold" numberOfLines={2}>
                  {s.name}
                </Text>
                <Text variant="label" weight="semibold" color={colors.royal}>
                  {servicePriceLabel(s)}
                </Text>
                {s.description ? (
                  <Text variant="small" numberOfLines={2}>
                    {s.description}
                  </Text>
                ) : null}
                <Badges>
                  {!!s.durationMinutes && (
                    <Badge tone="violet" icon={Clock}>
                      {formatDuration(s.durationMinutes)}
                    </Badge>
                  )}
                  {s.isFeatured && (
                    <Badge tone="gold" icon={Star}>
                      Featured
                    </Badge>
                  )}
                </Badges>
              </View>
            </Press>
            <CardActions name={s.name} checked={s.isAvailable} onLabel="On my page" offLabel="Hidden" toggleLabel={`Show ${s.name} on my page`} busy={busy === s.id} onToggle={(v) => void setAvailable(s, v)} onEdit={() => sheet.show(s)} onDelete={() => void remove(s)} />
          </Card>
        ))
      )}
      {sheet.item && (
        <ServiceSheet
          key={sheet.key}
          open={sheet.open}
          service={sheet.item === 'new' ? null : sheet.item}
          onClose={sheet.hide}
          onChanged={(s, done) => {
            replace(s)
            if (done) sheet.hide()
            else sheet.update(s)
          }}
        />
      )}
    </Screen>
  )
}

function ServiceSheet({ open, service, onClose, onChanged }: { open: boolean; service: BusinessServiceItem | null; onClose: () => void; onChanged: (s: BusinessServiceItem, done: boolean) => void }) {
  const { business } = useBusiness()
  const ui = useUi()
  const [form, setForm] = useState(() => toServiceForm(service))
  const [saved] = useState(() => JSON.stringify(form))
  const { errors, setErrors, check, edited } = useFieldErrors()
  const [problem, setProblem] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [photo, setPhoto] = useState<UploadFile | null>(null)
  const [uploading, setUploading] = useState(false)
  const set = (patch: Partial<ServiceForm>, ...messages: string[]) => {
    setForm((f) => ({ ...f, ...patch }))
    edited(...Object.keys(patch), ...messages)
  }
  const close = useDiscard(!saving && (JSON.stringify(form) !== saved || !!photo), onClose)

  async function save() {
    setProblem(null)
    if (!check(validateServiceForm(form))) return
    setSaving(true)
    try {
      let next = service ? await businessCatalogApi.updateService(business.id, service.id, toServicePayload(form)) : await businessCatalogApi.createService(business.id, toServicePayload(form))
      if (!service && photo) {
        // The service is saved either way; a failed photo is reported rather than undoing that.
        try {
          next = await businessCatalogApi.uploadServiceImage(business.id, next.id, photo)
        } catch (e) {
          ui.toast.error(`Service added, but the photo couldn’t be uploaded: ${getErrorMessage(e)}`)
        }
      }
      ui.toast.success(service ? 'Service saved.' : 'Service added.')
      onChanged(next, true)
    } catch (e) {
      setErrors(getFieldErrors(e))
      setProblem(getErrorMessage(e))
      setSaving(false)
    }
  }

  async function changePhoto(file: UploadFile | null) {
    if (!service) return setPhoto(file)
    setUploading(true)
    try {
      onChanged(file ? await businessCatalogApi.uploadServiceImage(business.id, service.id, file) : await businessCatalogApi.removeServiceImage(business.id, service.id), false)
      ui.toast.success(file ? 'Photo updated.' : 'Photo removed.')
    } catch (e) {
      ui.toast.error(getErrorMessage(e))
    } finally {
      setUploading(false)
    }
  }

  return (
    <Sheet
      open={open}
      size="full"
      onClose={close}
      dismissable={!saving}
      title={service ? `Edit ${service.name}` : 'Add service'}
      footer={
        <Button style={{ flex: 1 }} loading={saving} onPress={() => void save()}>
          {service ? 'Save service' : 'Add service'}
        </Button>
      }
    >
      <Notice text={problem} />
      <TextField label="Service name" required maxLength={150} value={form.name} error={errors.name} onChangeText={(name) => set({ name })} />
      <TextArea label="Description" rows={3} maxLength={2000} value={form.description} error={errors.description} onChangeText={(description) => set({ description })} />
      <TextField label="Price (₹)" keyboardType="decimal-pad" placeholder="Leave empty for “on request”" value={form.price} error={errors.priceInPaise} onChangeText={(price) => set({ price }, 'priceInPaise')} />
      <TextField label="Price note" placeholder="e.g. starting from, per hour" maxLength={50} value={form.priceNote} error={errors.priceNote} onChangeText={(priceNote) => set({ priceNote })} />
      <TextField label="Duration (minutes)" keyboardType="number-pad" placeholder="e.g. 45" value={form.duration} error={errors.durationMinutes} onChangeText={(duration) => set({ duration }, 'durationMinutes')} />
      <View>
        <ToggleRow title="Show on my page" text="Hidden services stay saved but aren’t shown." checked={form.isAvailable} onChange={(isAvailable) => set({ isAvailable })} last={false} />
        <ToggleRow title="Featured service" text="Shown first and highlighted." checked={form.isFeatured} onChange={(isFeatured) => set({ isFeatured })} />
      </View>
      <ImageField label="Service photo" placeholder="Add photo" src={service ? service.imageUrl : photo?.uri} busy={uploading} onPick={(file) => void changePhoto(file)} onRemove={() => void changePhoto(null)} />
    </Sheet>
  )
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'flex-start', gap: 13 },
})
