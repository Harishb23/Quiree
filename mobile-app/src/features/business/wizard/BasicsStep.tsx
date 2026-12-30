import { StyleSheet, View } from 'react-native'
import type { UploadFile } from '@/api/client'
import { categoryIcon } from '@/components/ui/CategoryIcon'
import { Checkbox } from '@/components/ui/Controls'
import { FieldShell, SelectField, TextArea, TextField } from '@/components/ui/Field'
import { Grid } from '@/components/ui/Grid'
import { Check } from '@/components/ui/icons'
import { ImageField } from '@/components/ui/ImageField'
import { Press } from '@/components/ui/Press'
import { Text } from '@/components/ui/Text'
import { haptics } from '@/lib/haptics'
import { colors, radius } from '@/theme'
import type { BusinessCategory } from '@/types/business'
import { Section, type StepProps } from './parts'

export interface Pictures {
  logo: string | null | undefined
  cover: string | null | undefined
  busy: 'logo' | 'cover' | null
  onPick: (kind: 'logo' | 'cover', file: UploadFile) => void
  onRemove: (kind: 'logo' | 'cover') => void
}

export function BasicsStep({ form, set, errors, categories, pictures }: StepProps & { categories: BusinessCategory[]; pictures: Pictures }) {
  const category = categories.find((c) => c.id === form.categoryId)
  const phone = form.phone ?? ''
  const same = !!phone.trim() && (form.whatsApp ?? '').trim() === phone.trim()
  return (
    <>
      <Section title="About your business" subtitle="Your name, category and how customers can reach you.">
        <TextField label="Business name" required maxLength={120} placeholder="e.g. Sole Street Footwear" value={form.name} error={errors.name} onChangeText={(name) => set({ name })} />
        <FieldShell label="Business category" required error={errors.categoryId}>
          <Grid min={140} max={4} gap={9}>
            {categories.map((c) => {
              const Icon = categoryIcon(c.icon)
              const on = c.id === form.categoryId
              return (
                <Press
                  key={c.id}
                  onPress={() => {
                    haptics.tap()
                    if (!on) set({ categoryId: c.id, subcategoryId: null })
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={c.name}
                  scaleTo={0.97}
                  style={[styles.category, on && styles.categoryOn]}
                >
                  <Icon size={21} color={on ? colors.white : colors.purple} />
                  <Text variant="caption" weight="medium" color={on ? colors.white : colors.text} numberOfLines={3} maxFontSizeMultiplier={1.1} style={{ flex: 1 }}>
                    {c.name}
                  </Text>
                  {on && (
                    // In the corner, so that a long name keeps its room.
                    <View style={styles.chosen}>
                      <Check size={12} color={colors.white} strokeWidth={3.5} />
                    </View>
                  )}
                </Press>
              )
            })}
          </Grid>
        </FieldShell>
        {!!category?.subcategories.length && (
          <SelectField
            label="Subcategory"
            placeholder="Choose a subcategory (optional)"
            value={form.subcategoryId ? String(form.subcategoryId) : ''}
            options={[{ value: '', label: 'No subcategory' }, ...category.subcategories.map((s) => ({ value: String(s.id), label: s.name }))]}
            onChange={(v) => set({ subcategoryId: v ? Number(v) : null })}
          />
        )}
        <TextArea label="Description" rows={5} counter maxLength={3000} placeholder="What do you sell or offer? What makes your business special?" value={form.description ?? ''} error={errors.description} onChangeText={(description) => set({ description })} />
        <TextField
          label="Year established"
          keyboardType="number-pad"
          maxLength={4}
          placeholder="e.g. 2012"
          value={form.yearEstablished == null ? '' : String(form.yearEstablished)}
          error={errors.yearEstablished}
          onChangeText={(v) => {
            const digits = v.replace(/\D/g, '')
            set({ yearEstablished: digits ? Number(digits) : null })
          }}
        />
      </Section>

      <Section title="Contact details">
        <TextField
          label="Business phone"
          keyboardType="phone-pad"
          autoComplete="tel"
          maxLength={30}
          placeholder="+91 98765 43210"
          value={phone}
          error={errors.phone}
          // Both numbers move together for as long as they are the same.
          onChangeText={(v) => set(same ? { phone: v, whatsApp: v } : { phone: v })}
        />
        <TextField label="WhatsApp number" keyboardType="phone-pad" maxLength={30} placeholder="+91 98765 43210" value={form.whatsApp ?? ''} error={errors.whatsApp} onChangeText={(whatsApp) => set({ whatsApp })} />
        {!!phone.trim() && <Checkbox label="Same as business phone" checked={same} onChange={(on) => set({ whatsApp: on ? phone : '' })} />}
        <TextField
          label="Business email"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="hello@yourshop.com"
          hint="Enquiry notifications go to your account email; this one is shown to customers."
          value={form.email ?? ''}
          error={errors.email}
          onChangeText={(email) => set({ email })}
        />
      </Section>

      <Section title="Pictures">
        <ImageField
          label="Business logo"
          hint="Square image works best · JPG, PNG or WEBP · up to 5 MB"
          placeholder="Add logo"
          aspect={[1, 1]}
          width={132}
          src={pictures.logo}
          busy={pictures.busy === 'logo'}
          disabled={!!pictures.busy}
          onPick={(file) => pictures.onPick('logo', file)}
          onRemove={() => pictures.onRemove('logo')}
        />
        <ImageField
          label="Cover image"
          hint="Landscape photo of your shop or products · up to 5 MB"
          placeholder="Add cover image"
          src={pictures.cover}
          busy={pictures.busy === 'cover'}
          disabled={!!pictures.busy}
          onPick={(file) => pictures.onPick('cover', file)}
          onRemove={() => pictures.onRemove('cover')}
        />
      </Section>
    </>
  )
}

const styles = StyleSheet.create({
  category: { flexDirection: 'row', alignItems: 'center', gap: 9, minHeight: 58, paddingHorizontal: 12, paddingVertical: 9, borderRadius: radius.md, borderWidth: 1, borderColor: colors.borderStrong, backgroundColor: colors.white },
  chosen: { position: 'absolute', top: 5, right: 5 },
  categoryOn: { backgroundColor: colors.purple, borderColor: colors.purple },
})
