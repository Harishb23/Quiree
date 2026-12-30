import { useState } from 'react'
import { router, useLocalSearchParams } from 'expo-router'
import { getErrorMessage } from '@/api/client'
import { authApi } from '@/api/endpoints'
import { AuthShell } from '@/components/AuthShell'
import { Button } from '@/components/ui/Button'
import { Alert } from '@/components/ui/Feedback'
import { PasswordField } from '@/components/ui/Field'
import { Lock } from '@/components/ui/icons'
import { Notice } from '@/components/ui/Notice'
import { useFieldErrors } from '@/hooks/useFieldErrors'
import { passwordProblem } from '@/lib/passwords'

export default function ResetPasswordScreen() {
  const { email, token } = useLocalSearchParams<{ email?: string; token?: string }>()
  const [{ password, confirm }, setForm] = useState({ password: '', confirm: '' })
  const { errors, setErrors, edited } = useFieldErrors<{ password?: string; confirm?: string }>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  const set = (key: 'password' | 'confirm') => (value: string) => {
    setForm((f) => ({ ...f, [key]: value }))
    edited(key)
  }

  async function submit() {
    const e = { password: passwordProblem(password) ?? undefined, confirm: confirm === password ? undefined : 'Passwords don’t match.' }
    setErrors(e)
    if (e.password || e.confirm) return
    setBusy(true)
    setError(null)
    try {
      setMessage((await authApi.resetPassword(email!, token!, password)).message)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  if (!email || !token)
    return (
      <AuthShell title="Invalid reset link" subtitle="The link is incomplete or has expired.">
        <Alert>Request a new link and open it from the email.</Alert>
        <Button full onPress={() => router.replace('/forgot-password')}>
          Request a new link
        </Button>
      </AuthShell>
    )

  return (
    <AuthShell title="Choose a new password" subtitle={email}>
      <Notice text={error} />
      {message ? (
        <>
          <Alert tone="success">{message}</Alert>
          <Button full onPress={() => router.replace('/login')}>
            Sign in
          </Button>
        </>
      ) : (
        <>
          <PasswordField label="New password" icon={Lock} value={password} onChangeText={set('password')} error={errors.password} hint="At least 8 characters with a letter and a number." autoComplete="new-password" />
          <PasswordField label="Confirm password" icon={Lock} value={confirm} onChangeText={set('confirm')} error={errors.confirm} autoComplete="new-password" returnKeyType="go" onSubmitEditing={() => void submit()} />
          <Button size="lg" full loading={busy} onPress={() => void submit()}>
            Save new password
          </Button>
        </>
      )}
    </AuthShell>
  )
}
