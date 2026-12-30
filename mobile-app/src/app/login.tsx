import { useRef, useState } from 'react'
import { View, type TextInput } from 'react-native'
import { router } from 'expo-router'
import { getErrorMessage } from '@/api/client'
import { AuthShell } from '@/components/AuthShell'
import { Button } from '@/components/ui/Button'
import { PasswordField, TextField } from '@/components/ui/Field'
import { Lock, ArrowRight, Mail } from '@/components/ui/icons'
import { Notice } from '@/components/ui/Notice'
import { Text } from '@/components/ui/Text'
import { useAuth } from '@/context/AuthContext'
import { useFieldErrors } from '@/hooks/useFieldErrors'
import { EMAIL } from '@/lib/passwords'
import { colors } from '@/theme'

export default function LoginScreen() {
  const { login, last } = useAuth()
  const [email, setEmail] = useState(last?.email ?? '')
  const [password, setPassword] = useState('')
  const { errors, setErrors, edited } = useFieldErrors<{ email?: string; password?: string }>()
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const passwordRef = useRef<React.ComponentRef<typeof TextInput>>(null)

  async function submit() {
    const e = {
      email: EMAIL.test(email.trim()) ? undefined : 'Enter a valid email address.',
      password: password ? undefined : 'Enter your password.',
    }
    setErrors(e)
    if (e.email || e.password) return
    setBusy(true)
    setError(null)
    try {
      // The start page takes it from here and opens the right area for this account.
      await login(email.trim(), password)
    } catch (err) {
      setError(getErrorMessage(err))
      setBusy(false)
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to your cards and your shop."
      below={
        <View style={{ alignItems: 'center', gap: 4 }}>
          <Text variant="small">New here?</Text>
          <Button variant="ghost" onPress={() => router.replace('/register')}>
            Create an account
          </Button>
        </View>
      }
    >
      <Notice text={error} />
      <TextField
        label="Email"
        icon={Mail}
        value={email}
        onChangeText={(v) => {
          setEmail(v)
          edited('email')
        }}
        error={errors.email}
        placeholder="you@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="username"
        returnKeyType="next"
        onSubmitEditing={() => passwordRef.current?.focus()}
      />
      <PasswordField
        label="Password"
        icon={Lock}
        inputRef={passwordRef}
        value={password}
        onChangeText={(v) => {
          setPassword(v)
          edited('password')
        }}
        error={errors.password}
        placeholder="Your password"
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={() => void submit()}
      />
      <Text variant="label" color={colors.purple} align="right" onPress={() => router.push('/forgot-password')} accessibilityRole="link">
        Forgot password?
      </Text>
      <Button size="lg" full loading={busy} icon={ArrowRight} onPress={() => void submit()}>
        Sign in
      </Button>
    </AuthShell>
  )
}
