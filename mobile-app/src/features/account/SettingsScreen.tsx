import { useState } from 'react'
import { View } from 'react-native'
import { getErrorMessage } from '@/api/client'
import { accountApi, authApi } from '@/api/endpoints'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader } from '@/components/ui/Card'
import { ToggleRow } from '@/components/ui/Controls'
import { Badge, ErrorState, SkeletonList } from '@/components/ui/Feedback'
import { PasswordField } from '@/components/ui/Field'
import { KeyRound, LogOut } from '@/components/ui/icons'
import { Notice } from '@/components/ui/Notice'
import { Screen } from '@/components/ui/Screen'
import { Text } from '@/components/ui/Text'
import { useAuth } from '@/context/AuthContext'
import { useUi } from '@/context/UiContext'
import { useAsync } from '@/hooks/useAsync'
import { useFieldErrors } from '@/hooks/useFieldErrors'
import { areaOf } from '@/lib/accounts'
import { passwordProblem } from '@/lib/passwords'
import { displayUrl } from '@/lib/url'
import { colors } from '@/theme'
import type { PublicSettings } from '@/types/api'
import { useLogout } from './useLogout'

/** Sign-in details for every account; profile visibility only exists for personal ones. */
export function SettingsScreen({ base }: { base: string }) {
  const { user } = useAuth()
  const logout = useLogout()
  if (!user) return null
  const personal = areaOf(user) === 'personal'
  return (
    <Screen title="Account settings" subtitle="Your account, privacy and security" back={base}>
      <Card style={{ gap: 14 }}>
        <CardHeader title="Account" />
        <Info label="Name" value={user.fullName} />
        <Info label="Login email" value={user.email} />
        {personal && <Info label="Your link" value={displayUrl(user.publicUrl)} />}
        <View style={{ gap: 6 }}>
          <Text variant="caption">Sign-in methods</Text>
          <View style={{ flexDirection: 'row', gap: 7 }}>
            {user.hasPassword && <Badge>Email & password</Badge>}
            {user.hasGoogle && <Badge>Google</Badge>}
          </View>
        </View>
        {personal && <Text variant="small">Your link and your QR code never change, so printed codes keep working forever.</Text>}
      </Card>
      {personal && <Visibility />}
      <PasswordCard />
      <Button variant="outline" icon={LogOut} onPress={() => void logout()}>
        Log out
      </Button>
    </Screen>
  )
}

const Info = ({ label, value }: { label: string; value: string }) => (
  <View style={{ gap: 2 }}>
    <Text variant="caption">{label}</Text>
    <Text variant="label" size={15} color={colors.text} selectable>
      {value}
    </Text>
  </View>
)

function Visibility() {
  const ui = useUi()
  const { data, error, reload, setData } = useAsync(() => accountApi.getPublicSettings())
  const [saving, setSaving] = useState(false)

  async function update(patch: Partial<PublicSettings>) {
    const next = { ...data!, ...patch }
    setSaving(true)
    try {
      setData(await accountApi.updatePublicSettings(next.isPublic, next.allowViewerModeSelection))
      ui.toast.success('Settings updated.')
    } catch (e) {
      ui.toast.error(getErrorMessage(e))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card style={{ gap: 6 }}>
      <CardHeader title="Who can see you" />
      {!data ? (
        error ? (
          <ErrorState message={error} onRetry={() => void reload()} />
        ) : (
          <SkeletonList rows={2} height={46} />
        )
      ) : (
        <>
          <ToggleRow last={false} title="Public profile" text="When off, your link and QR show “profile not found”." checked={data.isPublic} disabled={saving} onChange={(isPublic) => void update({ isPublic })} />
          <ToggleRow title="Let people choose a card" text="With more than one card, they are asked which one they want to see." checked={data.allowViewerModeSelection} disabled={saving} onChange={(allowViewerModeSelection) => void update({ allowViewerModeSelection })} />
        </>
      )}
    </Card>
  )
}

function PasswordCard() {
  const { user, refreshUser } = useAuth()
  const [form, setForm] = useState({ current: '', next: '', confirm: '' })
  const { errors, setErrors, edited } = useFieldErrors<Partial<typeof form>>()
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)
  const [saving, setSaving] = useState(false)
  if (!user) return null
  const existing = user.hasPassword
  const field = (key: keyof typeof form) => ({
    value: form[key],
    error: errors[key],
    onChangeText: (v: string) => {
      setForm((f) => ({ ...f, [key]: v }))
      edited(key)
    },
  })

  async function submit() {
    const found: Partial<typeof form> = {}
    if (existing && !form.current) found.current = 'Enter your current password.'
    const problem = passwordProblem(form.next)
    if (problem) found.next = problem
    if (form.confirm !== form.next) found.confirm = 'Passwords do not match.'
    setErrors(found)
    if (Object.keys(found).length) return
    setSaving(true)
    setMessage(null)
    try {
      await authApi.changePassword(existing ? form.current : null, form.next)
      setForm({ current: '', next: '', confirm: '' })
      setMessage({ tone: 'success', text: existing ? 'Password changed.' : 'Password set. You can now also sign in with email.' })
      await refreshUser().catch(() => {})
    } catch (e) {
      setMessage({ tone: 'error', text: getErrorMessage(e) })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card style={{ gap: 14 }}>
      <CardHeader title={existing ? 'Change password' : 'Set a password'} subtitle={existing ? undefined : 'You signed up with Google. Add a password to also sign in with email.'} />
      <Notice tone={message?.tone} text={message?.text} />
      {existing && <PasswordField label="Current password" autoComplete="current-password" {...field('current')} />}
      <PasswordField label="New password" autoComplete="new-password" hint="At least 8 characters with a letter and a number." {...field('next')} />
      <PasswordField label="Confirm new password" autoComplete="new-password" onSubmitEditing={() => void submit()} {...field('confirm')} />
      <Button icon={KeyRound} loading={saving} onPress={() => void submit()}>
        {existing ? 'Change password' : 'Set password'}
      </Button>
    </Card>
  )
}
