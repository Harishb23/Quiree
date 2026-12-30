import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { qrCampaignsApi } from '@/api/businessApi'
import { getErrorMessage } from '@/api/client'
import { Button } from '@/components/ui/Button'
import { SelectField, TextField } from '@/components/ui/Field'
import { Notice } from '@/components/ui/Notice'
import { Sheet } from '@/components/ui/Sheet'
import { Text } from '@/components/ui/Text'
import { useBusiness } from '@/context/BusinessContext'
import { DESTINATIONS, qrContrastProblem } from '@/lib/forms/campaignForm'
import { plural } from '@/lib/format'
import { StyledQr } from '@/qr/StyledQr'
import { colors, radius } from '@/theme'
import type { BulkQrCampaignRequest, QrCampaign } from '@/types/business'
import { PREVIEW_URL } from './CampaignSheet'
import { StyleFields } from './StyleFields'

const whole = (text: string) => (/^\d+$/.test(text.trim()) ? Number(text.trim()) : Number.NaN)

/** Numbered codes in one go: tables, rooms, stands. */
export function BulkSheet({ open, onClose, onSaved }: { open: boolean; onClose: () => void; onSaved: (list: QrCampaign[]) => void }) {
  const { business } = useBusiness()
  const [form, setForm] = useState<Omit<BulkQrCampaignRequest, 'count' | 'startNumber'>>({
    namePrefix: 'Table',
    destination: 'Products',
    foregroundColor: '#30243D',
    backgroundColor: '#FFFFFF',
    showLogo: true,
    frameText: 'Scan for menu',
  })
  const [countText, setCountText] = useState('10')
  const [startText, setStartText] = useState('1')
  const [saving, setSaving] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }))

  const count = whole(countText)
  const start = whole(startText)
  const countValid = count >= 1 && count <= 100
  const startValid = start >= 1
  const colourProblem = qrContrastProblem(form.foregroundColor, form.backgroundColor)
  const prefix = form.namePrefix.trim()
  const valid = !!prefix && countValid && startValid && !colourProblem

  async function save() {
    setSaving(true)
    setProblem(null)
    try {
      onSaved(await qrCampaignsApi.createBulk(business.id, { ...form, namePrefix: prefix, count, startNumber: start }))
    } catch (e) {
      setProblem(getErrorMessage(e))
      setSaving(false)
    }
  }

  return (
    <Sheet
      open={open}
      size="full"
      onClose={onClose}
      dismissable={!saving}
      title="Bulk create QR codes"
      subtitle="Perfect for restaurant tables, rooms or stands. Each one gets its own scan statistics."
      footer={
        <Button style={{ flex: 1 }} loading={saving} disabled={!valid} onPress={() => void save()}>
          {countValid ? `Create ${plural(count, 'code')}` : 'Create codes'}
        </Button>
      }
    >
      <View style={styles.stage}>
        <StyledQr url={PREVIEW_URL} width={176} foregroundColor={form.foregroundColor} backgroundColor={form.backgroundColor} logoUrl={business.logoUrl} showLogo={form.showLogo} frameText={form.frameText} label={`${prefix || 'Table'} ${startValid ? start : 1}`} />
      </View>
      <Notice text={problem} />
      <TextField label="Name prefix" required maxLength={60} value={form.namePrefix} onChangeText={(namePrefix) => set({ namePrefix })} />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <TextField label="How many" keyboardType="number-pad" maxLength={3} style={{ flex: 1 }} value={countText} error={countValid ? null : 'Between 1 and 100.'} onChangeText={setCountText} />
        <TextField label="Start numbering at" keyboardType="number-pad" maxLength={6} style={{ flex: 1 }} value={startText} error={startValid ? null : 'Must be 1 or more.'} onChangeText={setStartText} />
      </View>
      {!!prefix && countValid && startValid && (
        <Text variant="small">
          Creates “{prefix} {start}”{count > 1 ? ` to “${prefix} ${start + count - 1}”` : ''}.
        </Text>
      )}
      <SelectField label="When scanned, open" value={form.destination} options={DESTINATIONS.filter((d) => d.bulk).map((d) => ({ value: d.value, label: d.label, hint: d.hint }))} onChange={(destination) => set({ destination })} />
      <StyleFields form={form} set={set} error={colourProblem ?? undefined} hasLogo={!!business.logoUrl} />
    </Sheet>
  )
}

const styles = StyleSheet.create({
  stage: { alignItems: 'center', padding: 18, borderRadius: radius.lg, backgroundColor: colors.soft },
})
