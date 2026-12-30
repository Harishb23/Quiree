import { useMemo, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { businessCatalogApi, qrCampaignsApi } from '@/api/businessApi'
import { getErrorMessage, getFieldErrors } from '@/api/client'
import { Button } from '@/components/ui/Button'
import { ToggleRow } from '@/components/ui/Controls'
import { SelectField, TextField } from '@/components/ui/Field'
import { Notice } from '@/components/ui/Notice'
import { DateField, TimeField, today } from '@/components/ui/Pickers'
import { Sheet } from '@/components/ui/Sheet'
import { Text } from '@/components/ui/Text'
import { useBusiness } from '@/context/BusinessContext'
import { useAsync } from '@/hooks/useAsync'
import { useDiscard } from '@/hooks/useDiscard'
import { useFieldErrors } from '@/hooks/useFieldErrors'
import { DESTINATIONS, emptyCampaign, isoToLocalInput, localInputToIso, toCampaignForm, validateCampaign } from '@/lib/forms/campaignForm'
import { StyledQr } from '@/qr/StyledQr'
import { colors, radius } from '@/theme'
import type { QrCampaign, QrCampaignUpsertRequest } from '@/types/business'
import { StyleFields } from './StyleFields'

const HEX = /^#[0-9a-f]{6}$/i
export const PREVIEW_URL = 'https://example.com/bq/preview00'

/** Create or change one extra QR code: where it leads, how long it runs and how it looks. */
export function CampaignSheet({ open, campaign, onClose, onSaved }: { open: boolean; campaign: QrCampaign | null; onClose: () => void; onSaved: (c: QrCampaign) => void }) {
  const { business } = useBusiness()
  const [form, setForm] = useState<QrCampaignUpsertRequest>(() => (campaign ? toCampaignForm(campaign) : emptyCampaign()))
  const [saved] = useState(() => JSON.stringify(form))
  const { errors, setErrors, check, edited } = useFieldErrors()
  const [problem, setProblem] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const set = (patch: Partial<QrCampaignUpsertRequest>) => {
    setForm((f) => ({ ...f, ...patch }))
    edited(...Object.keys(patch), 'colors')
  }
  const close = useDiscard(!saving && JSON.stringify(form) !== saved, onClose)
  const dest = DESTINATIONS.find((d) => d.value === form.destination)!
  const live = useMemo(() => validateCampaign(form), [form])

  // Only the list that is needed for the chosen destination is loaded.
  const targets = useAsync<{ value: string; label: string }[]>(async () => {
    if (dest.needsTarget === 'product') return (await businessCatalogApi.products(business.id, { pageSize: 60, sort: 'name' })).items.map((p) => ({ value: p.id, label: p.name }))
    if (dest.needsTarget === 'offer') return (await businessCatalogApi.offers(business.id)).map((o) => ({ value: o.id, label: `${o.title}${o.state !== 'Live' ? ` (${o.state.toLowerCase()})` : ''}` }))
    return []
  }, [business.id, dest.needsTarget])

  // "2026-11-20T18:00" split over a date and a time field.
  const ends = isoToLocalInput(form.expiresAt)
  const setEnds = (date: string, time: string) => set({ expiresAt: localInputToIso(`${date}T${time}`) })

  async function save() {
    setProblem(null)
    if (!check(validateCampaign(form))) return
    setSaving(true)
    const body = { ...form, name: form.name.trim(), targetId: dest.needsTarget ? form.targetId : null }
    try {
      onSaved(campaign ? await qrCampaignsApi.update(business.id, campaign.id, body) : await qrCampaignsApi.create(business.id, body))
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
      title={campaign ? `Edit ${campaign.name}` : 'New QR campaign'}
      footer={
        <Button style={{ flex: 1 }} loading={saving} onPress={() => void save()}>
          {campaign ? 'Save changes' : 'Create QR code'}
        </Button>
      }
    >
      <View style={styles.stage}>
        <StyledQr
          url={campaign?.qrUrl ?? PREVIEW_URL}
          width={196}
          foregroundColor={HEX.test(form.foregroundColor) ? form.foregroundColor : '#30243D'}
          backgroundColor={HEX.test(form.backgroundColor) ? form.backgroundColor : '#FFFFFF'}
          logoUrl={business.logoUrl}
          showLogo={form.showLogo}
          frameText={form.frameText}
          label={form.name || null}
        />
        {!campaign && (
          <Text variant="caption" align="center">
            Preview — your real code is generated when you create it.
          </Text>
        )}
      </View>
      <Notice text={problem} />
      <TextField label="Name" required placeholder="e.g. Table 4, Packaging, Festive poster" maxLength={80} value={form.name} error={errors.name} onChangeText={(name) => set({ name })} />
      <SelectField label="When scanned, open" value={form.destination} hint={dest.hint} searchable={false} options={DESTINATIONS.map((d) => ({ value: d.value, label: d.label, hint: d.hint }))} onChange={(destination) => set({ destination, targetId: null })} />
      {dest.needsTarget && (
        <SelectField
          label={dest.needsTarget === 'product' ? 'Product' : 'Offer'}
          required
          placeholder={`Choose a${dest.needsTarget === 'offer' ? 'n' : ''} ${dest.needsTarget}…`}
          value={form.targetId ?? ''}
          error={errors.targetId ?? targets.error}
          hint={targets.loading ? 'Loading…' : targets.data?.length === 0 ? `You don’t have any ${dest.needsTarget}s yet.` : undefined}
          options={targets.data ?? []}
          onChange={(targetId) => set({ targetId })}
        />
      )}
      <View style={{ gap: 6 }}>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <DateField label="Ends on (optional)" placeholder="Never" min={today()} style={{ flex: 1.5 }} value={ends.slice(0, 10) || null} onChange={(d) => (d ? setEnds(d, ends.slice(11) || '23:59') : set({ expiresAt: null }))} />
          {!!ends && <TimeField label="At" style={{ flex: 1 }} value={ends.slice(11)} onChange={(t) => setEnds(ends.slice(0, 10), t)} />}
        </View>
        <Text variant="caption" color={errors.expiresAt ? colors.danger : colors.textMuted}>
          {errors.expiresAt ?? 'After this, scanners see “this campaign has ended”. Leave empty to keep it running.'}
        </Text>
      </View>
      <ToggleRow title="QR code is on" text="Turn off to pause the code without deleting it." checked={form.isEnabled} onChange={(isEnabled) => set({ isEnabled })} />
      <StyleFields form={form} set={set} error={errors.colors ?? live.colors} hasLogo={!!business.logoUrl} />
    </Sheet>
  )
}

const styles = StyleSheet.create({
  stage: { alignItems: 'center', gap: 10, padding: 18, borderRadius: radius.lg, backgroundColor: colors.soft },
})
