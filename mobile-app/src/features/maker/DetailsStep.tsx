import { useState } from 'react'
import { ActivityIndicator, StyleSheet, View } from 'react-native'
import { SocialLinksEditor } from '@/components/forms/SocialLinksEditor'
import { Avatar } from '@/components/ui/Avatar'
import { Card, CardHeader } from '@/components/ui/Card'
import { ChipTabs } from '@/components/ui/Controls'
import { FieldShell, TextArea, TextField } from '@/components/ui/Field'
import { FoldCard } from '@/components/ui/FoldCard'
import { Camera, Globe, Link, Mail, MapPin, Pencil, Phone } from '@/components/ui/icons'
import { Press } from '@/components/ui/Press'
import { Text } from '@/components/ui/Text'
import { useFieldChain } from '@/hooks/useFieldChain'
import type { CardForm } from '@/lib/forms/cardForm'
import { modeTypes } from '@/lib/modeTypes'
import { linkErrors, platformLabels } from '@/lib/socialLinks'
import { colors, shadow } from '@/theme'
import type { ModeType } from '@/types/api'

const ROLES = (Object.keys(modeTypes) as ModeType[]).map((value) => ({ value, label: modeTypes[value].short, icon: modeTypes[value].icon }))

type TextKey = Exclude<keyof CardForm, 'modeType' | 'socialLinks' | 'templateId'>

/** First step of the card maker: photo, name, work and how to get in touch. */
export function DetailsStep({ form, errors, set, setRole, first, photoUrl, uploading, onPhoto, loginEmail }: {
  form: CardForm
  errors: Record<string, string>
  set: (patch: Partial<CardForm>) => void
  setRole: (role: ModeType) => void
  /** The person's very first card: everything typed here becomes their profile. */
  first: boolean
  photoUrl: string | null
  uploading: boolean
  onPhoto: () => void
  loginEmail?: string
}) {
  const [open, setOpen] = useState({ summary: !!form.summary, links: form.socialLinks.length > 0 })
  const chain = useFieldChain(['fullName', 'designation', 'companyName', ...(first ? [] : ['modeName']), 'mobile', 'email', 'location', 'website'])
  const text = (key: TextKey) => ({ value: form[key], error: errors[key], onChangeText: (v: string) => set({ [key]: v }) })
  const row = linkErrors(errors)
  const links = form.socialLinks.map((l) => platformLabels[l.platform])

  return (
    <>
      <Card style={{ gap: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 16 }}>
          <Press onPress={onPhoto} disabled={uploading} accessibilityLabel={photoUrl ? 'Change your photo' : 'Add your photo'} accessibilityState={{ busy: uploading }}>
            <Avatar name={form.fullName || '?'} src={photoUrl} size={78} />
            {uploading ? (
              <View style={styles.busy}>
                <ActivityIndicator color={colors.white} />
              </View>
            ) : (
              <View style={styles.camera}>
                <Camera size={14} color={colors.white} strokeWidth={2.4} />
              </View>
            )}
          </Press>
          <TextField label="Your name" required style={{ flex: 1 }} maxLength={100} autoComplete="name" autoCapitalize="words" placeholder="First and last name" {...text('fullName')} {...chain.props('fullName')} />
        </View>
        <FieldShell label="What do you do?">
          <ChipTabs options={ROLES} value={form.modeType} onChange={setRole} bleed={16} />
        </FieldShell>
        <TextField label="Job title" maxLength={120} autoCapitalize="words" placeholder={`e.g. ${modeTypes[form.modeType].example}`} {...text('designation')} {...chain.props('designation')} />
        <TextField label="Company" maxLength={150} autoCapitalize="words" autoComplete="organization" placeholder="Where you work" {...text('companyName')} {...chain.props('companyName')} />
        {!first && <TextField label="Name of this card" required maxLength={60} hint="People see it when they switch between your cards." {...text('modeName')} {...chain.props('modeName')} />}
      </Card>

      <Card style={{ gap: 16 }}>
        <CardHeader title="How people reach you" subtitle={first ? 'Whoever scans your code can call, write or save you with one tap.' : 'Taken from your profile. What you change here counts for this card only.'} />
        <TextField label="Phone" icon={Phone} keyboardType="phone-pad" maxLength={30} autoComplete="tel" placeholder="+91 98765 43210" hint="Start with your country code, so WhatsApp works too." {...text('mobile')} {...chain.props('mobile')} />
        <TextField
          label="Email"
          icon={Mail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          placeholder="you@example.com"
          hint={
            loginEmail && !form.email ? (
              <Press onPress={() => set({ email: loginEmail })} hitSlop={8} style={{ alignSelf: 'flex-start' }}>
                <Text variant="caption" weight="semibold" color={colors.purple}>
                  Use {loginEmail}
                </Text>
              </Press>
            ) : undefined
          }
          {...text('email')}
          {...chain.props('email')}
        />
        <TextField label="City" icon={MapPin} maxLength={150} autoCapitalize="words" placeholder="City, Country" {...text('location')} {...chain.props('location')} />
        <TextField label="Website" icon={Globe} keyboardType="url" autoCapitalize="none" autoCorrect={false} placeholder="yourwebsite.com" {...text('website')} {...chain.props('website')} />
      </Card>

      <FoldCard icon={Link} title="Social links" note={links.length ? links.join(', ') : 'LinkedIn, Instagram, WhatsApp…'} open={open.links || Object.keys(row).length > 0} onToggle={() => setOpen((o) => ({ ...o, links: !o.links }))}>
        <SocialLinksEditor value={form.socialLinks} errors={row} onChange={(socialLinks) => set({ socialLinks })} />
      </FoldCard>

      <FoldCard icon={Pencil} title="A few words about you" note={form.summary.trim() && !open.summary ? form.summary.trim().slice(0, 60) : 'Optional'} open={open.summary} onToggle={() => setOpen((o) => ({ ...o, summary: !o.summary }))}>
        <TextArea rows={5} maxLength={2000} counter accessibilityLabel="A few words about you" placeholder="What you do, for whom, and what you’re good at." {...text('summary')} />
      </FoldCard>
    </>
  )
}

const styles = StyleSheet.create({
  camera: { position: 'absolute', right: -3, bottom: -3, width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.purple, borderWidth: 2, borderColor: colors.white, ...shadow.sm },
  busy: { ...StyleSheet.absoluteFill, borderRadius: 39, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(38, 20, 58, 0.5)' },
})
