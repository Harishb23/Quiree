import { StyleSheet, View } from 'react-native'
import { Button, IconButton } from '@/components/ui/Button'
import { SelectField, TextField } from '@/components/ui/Field'
import { Plus, Trash2 } from '@/components/ui/icons'
import { SOCIAL_PLATFORMS } from '@/lib/business'
import { colors, radius } from '@/theme'
import type { BusinessSocialLink } from '@/types/business'
import { Nothing, Problem, Section, type StepProps } from './parts'

const MAX_LINKS = 12
const link = { autoCapitalize: 'none', autoCorrect: false, keyboardType: 'url' } as const

export function OnlineStep({ form, set, errors }: StepProps) {
  const links = form.socialLinks
  const update = (index: number, patch: Partial<BusinessSocialLink>) => set({ socialLinks: links.map((l, i) => (i === index ? { ...l, ...patch } : l)) })
  function add() {
    const next = SOCIAL_PLATFORMS.find((p) => !links.some((l) => l.platform === p.value))?.value ?? 'Other'
    set({ socialLinks: [...links, { platform: next, label: null, url: '' }] })
  }
  return (
    <>
      <Section title="Website (optional)">
        <TextField placeholder="yourshop.com" accessibilityLabel="Website" {...link} value={form.website ?? ''} error={errors.website} onChangeText={(website) => set({ website })} />
      </Section>
      <Section title="Social media" subtitle="Add the profiles customers can follow. Bare links like instagram.com/yourshop are fine.">
        {links.length === 0 && <Nothing>No social links yet.</Nothing>}
        {links.map((l, i) => (
          <View key={i} style={styles.row}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
              <SelectField label="Platform" options={SOCIAL_PLATFORMS} value={l.platform} style={{ flex: 1 }} onChange={(platform) => update(i, { platform })} />
              <IconButton icon={Trash2} label="Remove this link" color={colors.danger} onPress={() => set({ socialLinks: links.filter((_, n) => n !== i) })} />
            </View>
            {l.platform === 'Other' && <TextField label="Label" placeholder="e.g. Zomato" maxLength={50} value={l.label ?? ''} onChangeText={(label) => update(i, { label })} />}
            <TextField label="Link" placeholder={SOCIAL_PLATFORMS.find((p) => p.value === l.platform)?.placeholder} {...link} value={l.url} error={errors[`social.${i}`]} onChangeText={(url) => update(i, { url })} />
          </View>
        ))}
        <Problem>{errors.socialLinks}</Problem>
        <Button size="sm" variant="secondary" icon={Plus} disabled={links.length >= MAX_LINKS} onPress={add}>
          Add social link
        </Button>
      </Section>
    </>
  )
}

const styles = StyleSheet.create({
  row: { gap: 11, padding: 13, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.mist },
})
