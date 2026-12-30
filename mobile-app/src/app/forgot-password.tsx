import { useState } from 'react'
import { getErrorMessage } from '@/api/client'
import { authApi } from '@/api/endpoints'
import { AuthShell } from '@/components/AuthShell'
import { Button } from '@/components/ui/Button'
import { Alert } from '@/components/ui/Feedback'
import { TextField } from '@/components/ui/Field'
import { Mail, Send } from '@/components/ui/icons'
import { Notice } from '@/components/ui/Notice'
import { goBack } from '@/components/ui/Screen'
import { useAuth } from '@/context/AuthContext'
import { EMAIL } from '@/lib/passwords'

export default function ForgotPasswordScreen() {
  const { last } = useAuth()
  const [email, setEmail] = useState(last?.email ?? '')
  const [invalid, setInvalid] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  async function submit() {
    const ok = EMAIL.test(email.trim())
    setInvalid(!ok)
    if (!ok) return
    setBusy(true)
    setError(null)
    try {
      setMessage((await authApi.forgotPassword(email.trim())).message)
    } catch (e) {
      setError(getErrorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell title="Reset your password" subtitle="We’ll email you a link to choose a new one.">
      <Notice text={error} />
      {message ? (
        <>
          <Alert tone="success">{message}</Alert>
          <Button full variant="secondary" onPress={() => goBack('/login')}>
            Back to sign in
          </Button>
        </>
      ) : (
        <>
          <TextField
            label="Email"
            icon={Mail}
            value={email}
            onChangeText={setEmail}
            error={invalid ? 'Enter a valid email address.' : null}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            placeholder="you@example.com"
            returnKeyType="send"
            onSubmitEditing={() => void submit()}
          />
          <Button size="lg" full loading={busy} icon={Send} onPress={() => void submit()}>
            Send reset link
          </Button>
        </>
      )}
    </AuthShell>
  )
}
