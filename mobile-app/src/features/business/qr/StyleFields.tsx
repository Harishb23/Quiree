import { StyleSheet, View } from 'react-native'
import { ToggleRow } from '@/components/ui/Controls'
import { FieldShell, TextField } from '@/components/ui/Field'
import { ColorField } from '@/components/ui/Pickers'
import { Press } from '@/components/ui/Press'
import { Text } from '@/components/ui/Text'
import { COLOR_PRESETS } from '@/lib/forms/campaignForm'
import { colors, radius } from '@/theme'
import type { QrCampaignStyle } from '@/types/business'

const DARK = ['#30243D', '#452269', '#58308B', '#6B4E16', '#000000']
const LIGHT = ['#FFFFFF', '#F8F5FF', '#FBF5E6', '#EEF3FF', '#ECFDF8']

/** Colours, caption and logo of a code. */
export function StyleFields({ form, set, error, hasLogo }: { form: QrCampaignStyle; set: (patch: Partial<QrCampaignStyle>) => void; error?: string; hasLogo: boolean }) {
  return (
    <>
      <FieldShell label="Look" error={error}>
        <View style={styles.presets}>
          {COLOR_PRESETS.map((p) => {
            const on = form.foregroundColor === p.fg && form.backgroundColor === p.bg
            return (
              <Press key={p.label} onPress={() => set({ foregroundColor: p.fg, backgroundColor: p.bg })} accessibilityLabel={`${p.label} colours`} accessibilityState={{ selected: on }} style={[styles.preset, { backgroundColor: p.bg }, on && { borderColor: colors.purple, borderWidth: 2 }]}>
                <Text variant="label" color={p.fg}>
                  {p.label}
                </Text>
              </Press>
            )
          })}
        </View>
      </FieldShell>
      <ColorField label="Code colour" value={form.foregroundColor} swatches={DARK} onChange={(c) => set({ foregroundColor: c.toUpperCase() })} />
      <ColorField label="Background" value={form.backgroundColor} swatches={LIGHT} onChange={(c) => set({ backgroundColor: c.toUpperCase() })} />
      <TextField label="Caption under the code" placeholder="e.g. Scan for menu" maxLength={40} value={form.frameText ?? ''} onChangeText={(v) => set({ frameText: v || null })} />
      <ToggleRow title="Show my logo in the centre" text={hasLogo ? undefined : 'Add a logo to your page first.'} checked={form.showLogo} onChange={(showLogo) => set({ showLogo })} />
    </>
  )
}

const styles = StyleSheet.create({
  presets: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  preset: { minHeight: 42, justifyContent: 'center', paddingHorizontal: 15, borderRadius: radius.sm, borderWidth: 1, borderColor: colors.borderStrong },
})
