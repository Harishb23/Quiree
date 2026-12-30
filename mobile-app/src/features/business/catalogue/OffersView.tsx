import { useState, type ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { businessCatalogApi } from '@/api/businessApi'
import { getErrorMessage, getFieldErrors, type UploadFile } from '@/api/client'
import { Img } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ChipTabs, Segmented, ToggleRow } from '@/components/ui/Controls'
import { Badge, EmptyState, ErrorState, SkeletonList } from '@/components/ui/Feedback'
import { FieldShell, TextArea, TextField } from '@/components/ui/Field'
import { CalendarDays, Plus, Star, Tag } from '@/components/ui/icons'
import { ImageField } from '@/components/ui/ImageField'
import { Notice } from '@/components/ui/Notice'
import { DateField } from '@/components/ui/Pickers'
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
import { OFFER_STATES } from '@/lib/business'
import { offerDates, toOfferForm, toOfferPayload, validateOfferForm, type DiscountKind, type OfferForm } from '@/lib/forms/offerForm'
import { colors, gradients } from '@/theme'
import type { Offer, OfferState } from '@/types/business'
import { offerValue } from '../insights'
import { CardActions } from './parts'

type Tab = 'All' | OfferState
const STATES = Object.keys(OFFER_STATES) as OfferState[]
const KINDS: { value: DiscountKind; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'percent', label: 'Percentage' },
  { value: 'amount', label: 'Amount' },
]

export function OffersView({ tabs }: { tabs: ReactNode }) {
  const { business } = useBusiness()
  const ui = useUi()
  const offers = useAsync(() => businessCatalogApi.offers(business.id), [business.id])
  useReloadOnFocus(offers.reload)
  const [tab, setTab] = useState<Tab>('All')
  const sheet = useSheetItem<Offer | 'new'>()
  const [busy, setBusy] = useState<string | null>(null)
  const list = offers.data
  const shown = tab === 'All' ? (list ?? []) : (list ?? []).filter((o) => o.state === tab)

  const replace = (o: Offer) => offers.setData((prev) => (prev?.some((x) => x.id === o.id) ? prev.map((x) => (x.id === o.id ? o : x)) : [o, ...(prev ?? [])]))

  async function setActive(o: Offer, isActive: boolean) {
    setBusy(o.id)
    try {
      replace(await businessCatalogApi.updateOffer(business.id, o.id, { ...toOfferPayload(toOfferForm(o)), isActive }))
      ui.toast.success(isActive ? `${o.title} is active.` : `${o.title} is paused.`)
    } catch (e) {
      ui.toast.error(getErrorMessage(e))
    } finally {
      setBusy(null)
    }
  }

  async function remove(o: Offer) {
    if (!(await ui.confirm({ title: 'Delete offer?', message: `${o.title} will be permanently removed. To hide it temporarily, switch it off instead.`, confirmLabel: 'Delete', danger: true }))) return
    setBusy(o.id)
    try {
      await businessCatalogApi.deleteOffer(business.id, o.id)
      offers.setData((prev) => (prev ?? []).filter((x) => x.id !== o.id))
      ui.toast.success('Offer deleted.')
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
      subtitle="Sales, discounts and promotions"
      toolbar={tabs}
      onRefresh={offers.reload}
      actions={
        <Button size="sm" icon={Plus} accessibilityLabel="Create offer" onPress={() => sheet.show('new')}>
          Add
        </Button>
      }
    >
      {!list ? (
        offers.error ? (
          <ErrorState message={offers.error} onRetry={() => void offers.reload()} />
        ) : (
          <SkeletonList rows={3} height={190} />
        )
      ) : list.length === 0 ? (
        <EmptyState
          icon={Tag}
          title="No offers yet"
          text="Run a festive sale, a weekend discount or a launch promotion. Customers see it at the top of your page."
          action={
            <Button icon={Plus} onPress={() => sheet.show('new')}>
              Create offer
            </Button>
          }
        />
      ) : (
        <>
          <ChipTabs<Tab> options={[{ value: 'All', label: 'All', count: list.length }, ...STATES.map((s) => ({ value: s, label: OFFER_STATES[s].label, count: list.filter((o) => o.state === s).length }))]} value={tab} onChange={setTab} />
          {shown.length === 0 && tab !== 'All' && <EmptyState icon={Tag} title={`No ${OFFER_STATES[tab].label.toLowerCase()} offers`} text="Try another tab." />}
          {shown.map((o) => (
            <OfferCard key={o.id} offer={o} busy={busy === o.id} onEdit={() => sheet.show(o)} onToggle={(v) => void setActive(o, v)} onDelete={() => void remove(o)} />
          ))}
        </>
      )}
      {sheet.item && (
        <OfferSheet
          key={sheet.key}
          open={sheet.open}
          offer={sheet.item === 'new' ? null : sheet.item}
          onClose={sheet.hide}
          onChanged={(o, done) => {
            replace(o)
            if (done) sheet.hide()
            else sheet.update(o)
          }}
        />
      )}
    </Screen>
  )
}

function OfferCard({ offer: o, busy, onEdit, onToggle, onDelete }: { offer: Offer; busy: boolean; onEdit: () => void; onToggle: (v: boolean) => void; onDelete: () => void }) {
  const value = offerValue(o)
  return (
    <Card padded={false} style={[{ overflow: 'hidden' }, o.isFeatured && { borderColor: '#eddcb3' }]}>
      <Press onPress={onEdit} accessibilityLabel={`Edit ${o.title}`} scaleTo={0.985}>
        {o.bannerUrl ? (
          <Img src={o.bannerUrl} style={styles.banner} />
        ) : (
          <LinearGradient colors={gradients.night} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.banner, styles.headline]}>
            <Text variant="h1" color={colors.gold} align="center" numberOfLines={2}>
              {value ?? o.title}
            </Text>
          </LinearGradient>
        )}
        <View style={styles.badges}>
          <Badge tone={OFFER_STATES[o.state].tone}>{OFFER_STATES[o.state].label}</Badge>
          {o.isFeatured && (
            <Badge tone="gold" icon={Star}>
              Featured
            </Badge>
          )}
        </View>
        <View style={styles.body}>
          <Text variant="label" size={16} weight="semibold" numberOfLines={2}>
            {o.title}
          </Text>
          {value && (
            <Text variant="label" weight="semibold" color={colors.royal}>
              {value}
            </Text>
          )}
          {o.description ? (
            <Text variant="small" numberOfLines={2}>
              {o.description}
            </Text>
          ) : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
            <CalendarDays size={14} color={colors.mutedPurple} />
            <Text variant="caption">{offerDates(o)}</Text>
          </View>
        </View>
      </Press>
      <View style={{ paddingHorizontal: 14, paddingBottom: 10 }}>
        <CardActions name={o.title} checked={o.isActive} onLabel="Active" offLabel="Paused" toggleLabel={`${o.title} active`} busy={busy} onToggle={onToggle} onEdit={onEdit} onDelete={onDelete} />
      </View>
    </Card>
  )
}

function OfferSheet({ open, offer, onClose, onChanged }: { open: boolean; offer: Offer | null; onClose: () => void; onChanged: (o: Offer, done: boolean) => void }) {
  const { business } = useBusiness()
  const ui = useUi()
  const [form, setForm] = useState(() => toOfferForm(offer))
  const [saved] = useState(() => JSON.stringify(form))
  const { errors, setErrors, check, edited } = useFieldErrors()
  const [problem, setProblem] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [banner, setBanner] = useState<UploadFile | null>(null)
  const [uploading, setUploading] = useState(false)
  const set = (patch: Partial<OfferForm>, ...messages: string[]) => {
    setForm((f) => ({ ...f, ...patch }))
    edited(...Object.keys(patch), ...messages)
  }
  const close = useDiscard(!saving && (JSON.stringify(form) !== saved || !!banner), onClose)

  async function save() {
    setProblem(null)
    if (!check(validateOfferForm(form))) return
    setSaving(true)
    try {
      let next = offer ? await businessCatalogApi.updateOffer(business.id, offer.id, toOfferPayload(form)) : await businessCatalogApi.createOffer(business.id, toOfferPayload(form))
      if (!offer && banner) {
        // The offer is saved either way; a failed banner is reported rather than undoing that.
        try {
          next = await businessCatalogApi.uploadOfferBanner(business.id, next.id, banner)
        } catch (e) {
          ui.toast.error(`Offer created, but the banner couldn’t be uploaded: ${getErrorMessage(e)}`)
        }
      }
      ui.toast.success(offer ? 'Offer saved.' : 'Offer created.')
      onChanged(next, true)
    } catch (e) {
      setErrors(getFieldErrors(e))
      setProblem(getErrorMessage(e))
      setSaving(false)
    }
  }

  async function changeBanner(file: UploadFile | null) {
    if (!offer) return setBanner(file)
    setUploading(true)
    try {
      onChanged(file ? await businessCatalogApi.uploadOfferBanner(business.id, offer.id, file) : await businessCatalogApi.removeOfferBanner(business.id, offer.id), false)
      ui.toast.success(file ? 'Banner updated.' : 'Banner removed.')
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
      title={offer ? `Edit ${offer.title}` : 'Create offer'}
      footer={
        <Button style={{ flex: 1 }} loading={saving} onPress={() => void save()}>
          {offer ? 'Save offer' : 'Create offer'}
        </Button>
      }
    >
      <Notice text={problem} />
      <TextField label="Offer title" required maxLength={120} placeholder="e.g. Diwali Sale" value={form.title} error={errors.title} onChangeText={(title) => set({ title })} />
      <TextArea label="Description" rows={3} maxLength={1000} value={form.description} error={errors.description} onChangeText={(description) => set({ description })} />
      <FieldShell label="Discount">
        <Segmented options={KINDS} value={form.kind} onChange={(kind) => set({ kind })} />
      </FieldShell>
      {form.kind === 'percent' && <TextField label="Discount (%)" keyboardType="number-pad" placeholder="e.g. 20" maxLength={3} value={form.percent} error={errors.discountPercent} onChangeText={(percent) => set({ percent }, 'discountPercent')} />}
      {form.kind === 'amount' && <TextField label="Discount amount (₹)" keyboardType="decimal-pad" placeholder="e.g. 500" value={form.amount} error={errors.discountAmountInPaise} onChangeText={(amount) => set({ amount }, 'discountAmountInPaise')} />}
      <DateField label="Start date" hint="Leave empty to start now." placeholder="Starts now" value={form.startDate || null} error={errors.startDate} onChange={(d) => set({ startDate: d ?? '' }, 'endDate')} />
      <DateField label="End date" hint="Leave empty for no end date." placeholder="No end date" min={form.startDate || undefined} value={form.endDate || null} error={errors.endDate} onChange={(d) => set({ endDate: d ?? '' })} />
      <View>
        <ToggleRow title="Active" text="Switch off to pause the offer without deleting it." checked={form.isActive} onChange={(isActive) => set({ isActive })} last={false} />
        <ToggleRow title="Featured offer" text="Highlighted at the top of your page." checked={form.isFeatured} onChange={(isFeatured) => set({ isFeatured })} />
      </View>
      <ImageField label="Offer banner" hint="Wide image works best (3:1) · JPG, PNG or WEBP · up to 5 MB" placeholder="Add banner" aspect={[3, 1]} src={offer ? offer.bannerUrl : banner?.uri} busy={uploading} onPick={(file) => void changeBanner(file)} onRemove={() => void changeBanner(null)} />
    </Sheet>
  )
}

const styles = StyleSheet.create({
  banner: { width: '100%', aspectRatio: 3 },
  headline: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  badges: { position: 'absolute', left: 10, top: 10, flexDirection: 'row', gap: 6 },
  body: { padding: 14, gap: 4 },
})
