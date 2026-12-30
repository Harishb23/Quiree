import { useEffect, useRef, useState, type ComponentRef } from 'react'
import { View, type ScrollView } from 'react-native'
import { useLocalSearchParams } from 'expo-router'
import { getErrorMessage, getFieldErrors } from '@/api/client'
import { modesApi, profileApi } from '@/api/endpoints'
import { SocialLinksEditor } from '@/components/forms/SocialLinksEditor'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader } from '@/components/ui/Card'
import { DraftNote } from '@/components/ui/DraftNote'
import { ErrorState, Loader } from '@/components/ui/Feedback'
import { TextArea, TextField } from '@/components/ui/Field'
import { Camera, Globe, Mail, MapPin, Phone, Save, User } from '@/components/ui/icons'
import { useImagePicker } from '@/components/ui/ImageField'
import { Notice } from '@/components/ui/Notice'
import { Press } from '@/components/ui/Press'
import { Screen } from '@/components/ui/Screen'
import { useAuth } from '@/context/AuthContext'
import { useUi } from '@/context/UiContext'
import { FillCard } from '@/features/modes/FillCard'
import { useAsync } from '@/hooks/useAsync'
import { useDraft } from '@/hooks/useDraft'
import { useFieldChain } from '@/hooks/useFieldChain'
import { useFieldErrors } from '@/hooks/useFieldErrors'
import { useUnsavedGuard } from '@/hooks/useUnsavedGuard'
import { EMAIL } from '@/lib/passwords'
import { linkErrors, linkErrorsToRows, normalizeSocialLinks } from '@/lib/socialLinks'
import { normalizeUrlInput, safeUrl } from '@/lib/url'
import type { Profile, SocialLink, UpdateProfileRequest } from '@/types/api'

const toForm = (p: Profile): UpdateProfileRequest => ({
  fullName: p.fullName,
  email: p.email ?? '',
  mobile: p.mobile ?? '',
  location: p.location ?? '',
  website: p.website ?? '',
  summary: p.summary ?? '',
  socialLinks: p.socialLinks,
})

function validate(form: UpdateProfileRequest): Record<string, string> {
  const e: Record<string, string> = {}
  if (form.fullName.length < 2) e.fullName = 'Full name must be at least 2 characters.'
  if (form.email && !EMAIL.test(form.email)) e.email = 'Enter a valid email address.'
  if (form.mobile && !/^[+\d][\d\s()-]{6,}$/.test(form.mobile)) e.mobile = 'Enter a valid phone number.'
  if (form.website && !safeUrl(form.website)) e.website = 'Enter a valid website URL.'
  form.socialLinks.forEach((l, i) => {
    if (!safeUrl(l.url)) e[`socialLinks.${i}`] = 'Enter a valid link.'
  })
  return e
}

const CHAIN = ['fullName', 'email', 'mobile', 'location', 'website', 'summary'] as const

/** The person behind all cards. `?focus=` goes straight to one field, `photo` or `links`. */
export function MyProfileScreen() {
  const { data, error, reload, setData } = useAsync(() => profileApi.get())
  if (!data)
    return (
      <Screen title="My Profile" back="/personal">
        {error ? <ErrorState message={error} onRetry={() => void reload()} /> : <Loader label="Loading your profile…" />}
      </Screen>
    )
  return <Editor profile={data} onSaved={setData} />
}

function Editor({ profile, onSaved }: { profile: Profile; onSaved: (p: Profile) => void }) {
  const ui = useUi()
  const { updateUser } = useAuth()
  const { focus } = useLocalSearchParams<{ focus?: string }>()
  const chain = useFieldChain(CHAIN)
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null)
  const pick = useImagePicker()
  const { data: cards } = useAsync(() => modesApi.list(), [], 'modes')
  const [form, setForm] = useState(() => toForm(profile))
  const [saved, setSaved] = useState(() => JSON.stringify(form))
  const { errors, setErrors, check, edited, editedList } = useFieldErrors()
  const [problem, setProblem] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const dirty = JSON.stringify(form) !== saved
  const draft = useDraft({ name: 'profile', base: saved, value: form, changed: dirty, restore: setForm })
  useUnsavedGuard(dirty, { save, onDiscard: draft.forget })

  // Someone who came here for one thing gets it right away, once the page has slid in.
  useEffect(() => {
    if (!focus) return
    const timer = setTimeout(() => {
      if (focus === 'photo') void changePhoto()
      else if (focus === 'links') scroll.current?.scrollToEnd({ animated: true })
      else chain.focus(focus as (typeof CHAIN)[number])
    }, 450)
    return () => clearTimeout(timer)
    // Only when the page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const text = (key: (typeof CHAIN)[number]) => ({
    value: form[key] ?? '',
    error: errors[key],
    // Enter starts a new line in the long text instead of leaving it.
    ...(key === 'summary' ? { inputRef: chain.props(key).inputRef } : chain.props(key)),
    onChangeText: (v: string) => {
      setForm((f) => ({ ...f, [key]: v }))
      edited(key)
    },
  })

  async function save(): Promise<boolean> {
    const payload: UpdateProfileRequest = {
      fullName: form.fullName.trim(),
      website: form.website?.trim() ? normalizeUrlInput(form.website) : null,
      email: form.email?.trim() || null,
      mobile: form.mobile?.trim() || null,
      location: form.location?.trim() || null,
      summary: form.summary?.trim() || null,
      socialLinks: normalizeSocialLinks(form.socialLinks),
    }
    const inRows = (found: Record<string, string>) => linkErrorsToRows(found, payload.socialLinks, form.socialLinks)
    setProblem(null)
    if (!check(inRows(validate(payload)))) return false
    setSaving(true)
    try {
      const next = await profileApi.update(payload)
      onSaved(next)
      setForm(toForm(next))
      setSaved(JSON.stringify(toForm(next)))
      updateUser({ fullName: next.fullName })
      ui.toast.success('Profile saved.')
      return true
    } catch (e) {
      setErrors(inRows(getFieldErrors(e)))
      setProblem(getErrorMessage(e))
      return false
    } finally {
      setSaving(false)
    }
  }

  async function changePhoto() {
    const picked = await pick({ title: 'Profile photo', aspect: [1, 1], maxMb: 2, canRemove: !!profile.photoUrl })
    if (picked !== 'remove' && !picked[0]) return
    setUploading(true)
    try {
      const next = picked === 'remove' ? await profileApi.removePhoto() : await profileApi.uploadPhoto(picked[0]!)
      onSaved(next)
      updateUser({ photoUrl: next.photoUrl })
      ui.toast.success(picked === 'remove' ? 'Photo removed.' : 'Photo updated.')
    } catch (e) {
      ui.toast.error(getErrorMessage(e))
    } finally {
      setUploading(false)
    }
  }

  const setLinks = (socialLinks: SocialLink[]) => {
    setForm((f) => ({ ...f, socialLinks }))
    editedList('socialLinks', form.socialLinks, socialLinks)
  }

  function undo() {
    draft.forget()
    setForm(JSON.parse(saved) as UpdateProfileRequest)
    setErrors({})
  }

  return (
    <Screen
      title="My Profile"
      subtitle="Shared by all your cards"
      back="/personal"
      scrollRef={scroll}
      footer={
        <Button icon={Save} style={{ flex: 1 }} loading={saving} disabled={!dirty} onPress={() => void save()}>
          Save profile
        </Button>
      }
    >
      <Notice text={problem} />
      {draft.restored && <DraftNote text="Your unsaved changes are back." label="Undo them" onDrop={undo} />}
      <Card style={{ gap: 14 }}>
        <CardHeader title="Profile photo" subtitle="A square photo works best. JPG, PNG or WEBP up to 2 MB." />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18 }}>
          <Press onPress={() => void changePhoto()} disabled={uploading} accessibilityLabel="Change profile photo">
            <Avatar name={form.fullName || profile.fullName} src={profile.photoUrl} size={92} />
          </Press>
          <Button icon={Camera} variant="secondary" loading={uploading} onPress={() => void changePhoto()} style={{ flexShrink: 1 }}>
            {profile.photoUrl ? 'Change photo' : 'Upload photo'}
          </Button>
        </View>
      </Card>

      <Card style={{ gap: 16 }}>
        <CardHeader title="Personal details" subtitle="These details appear on your public profile and saved contact card." />
        <TextField label="Full name" required icon={User} maxLength={100} autoComplete="name" {...text('fullName')} />
        <TextField label="Public contact email" icon={Mail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} hint="Shown to viewers. Your login email stays private." {...text('email')} />
        <TextField label="Mobile number" icon={Phone} keyboardType="phone-pad" maxLength={30} autoComplete="tel" {...text('mobile')} />
        <TextField label="Location" icon={MapPin} maxLength={150} placeholder="City, Country" {...text('location')} />
        <TextField label="Personal website" icon={Globe} keyboardType="url" autoCapitalize="none" autoCorrect={false} placeholder="yourwebsite.com" {...text('website')} />
        <TextArea label="Professional summary" rows={5} maxLength={2000} counter hint="Used on every card without a text of its own." {...text('summary')} />
      </Card>

      {cards && <FillCard cards={cards} />}

      <Card style={{ gap: 14 }}>
        <CardHeader title="Social links" subtitle="Shown on all your cards. A card can have its own link instead." />
        <SocialLinksEditor value={form.socialLinks} errors={linkErrors(errors)} onChange={setLinks} />
      </Card>
    </Screen>
  )
}
