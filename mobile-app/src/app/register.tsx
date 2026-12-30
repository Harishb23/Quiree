import { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { getErrorMessage, getFieldErrors } from '@/api/client'
import { authApi } from '@/api/endpoints'
import { AuthShell } from '@/components/AuthShell'
import { Button } from '@/components/ui/Button'
import { IconTile } from '@/components/ui/Card'
import { FieldShell, PasswordField, TextField } from '@/components/ui/Field'
import { ArrowRight, AtSign, Check, Lock, Mail, Store, UserRound } from '@/components/ui/icons'
import { Notice } from '@/components/ui/Notice'
import { Press } from '@/components/ui/Press'
import { Text } from '@/components/ui/Text'
import { useAuth } from '@/context/AuthContext'
import { useDebounced } from '@/hooks/useDebounced'
import { useFieldChain } from '@/hooks/useFieldChain'
import { useFieldErrors } from '@/hooks/useFieldErrors'
import { accountTypeFrom } from '@/lib/accounts'
import { EMAIL, passwordProblem } from '@/lib/passwords'
import { colors, radius } from '@/theme'
import type { AccountType, UsernameAvailability } from '@/types/api'

const USERNAME = /^[a-z0-9](?:[a-z0-9]|-(?!-))*[a-z0-9]$/

const TYPES: { value: AccountType; title: string; text: string; icon: typeof Store }[] = [
  { value: 'Personal', title: 'Personal', text: 'For you: resume, skills and contact card', icon: UserRound },
  { value: 'Business', title: 'Business', text: 'For your shop: products, offers and enquiries', icon: Store },
]

function usernameProblem(v: string): string | null {
  if (!v) return null
  if (v.length < 3 || v.length > 30) return 'Use 3–30 characters.'
  return USERNAME.test(v) ? null : 'Use lowercase letters, numbers and single hyphens.'
}

export default function RegisterScreen() {
  const { register } = useAuth()
  const params = useLocalSearchParams<{ type?: string }>()
  const [accountType, setAccountType] = useState<AccountType>(accountTypeFrom(params.type))
  const [form, setForm] = useState({ fullName: '', email: '', username: '', password: '' })
  const { errors, setErrors, edited } = useFieldErrors()
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [availability, setAvailability] = useState<UsernameAvailability | null>(null)

  const username = form.username.trim()
  const settled = useDebounced(username, 450)
  useEffect(() => {
    if (accountType !== 'Personal' || !settled || usernameProblem(settled)) return
    let cancelled = false
    authApi
      .usernameAvailable(settled)
      .then((a) => !cancelled && setAvailability(a))
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [settled, accountType])

  const checked = availability?.username === username ? availability : null
  const set = (key: keyof typeof form) => (value: string) => {
    setForm((f) => ({ ...f, [key]: value }))
    edited(key)
  }

  async function submit() {
    const e: Record<string, string> = {}
    if (form.fullName.trim().length < 2) e.fullName = 'Enter your full name.'
    if (!EMAIL.test(form.email.trim())) e.email = 'Enter a valid email address.'
    if (accountType === 'Personal') {
      const problem = usernameProblem(username)
      if (problem) e.username = problem
      else if (checked && !checked.available) e.username = checked.reason ?? 'That username is taken.'
    }
    const weak = passwordProblem(form.password)
    if (weak) e.password = weak
    setErrors(e)
    if (Object.keys(e).length) return
    setBusy(true)
    setError(null)
    try {
      await register({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
        username: accountType === 'Personal' && username ? username : undefined,
        accountType,
      })
    } catch (err) {
      setErrors(getFieldErrors(err))
      setError(getErrorMessage(err))
      setBusy(false)
    }
  }

  const chain = useFieldChain(['fullName', 'email', ...(accountType === 'Personal' ? ['username'] : []), 'password'], () => void submit())
  return (
    <AuthShell
      title="Create your account"
      subtitle="One permanent QR code. Free to start."
      below={
        <View style={{ alignItems: 'center', gap: 4 }}>
          <Text variant="small">Already have an account?</Text>
          <Button variant="ghost" onPress={() => router.replace('/login')}>
            Sign in
          </Button>
        </View>
      }
    >
      <FieldShell label="What are you creating?" hint="Each email can hold one account. Need both? Use a different email for the second one.">
        <View style={{ gap: 10 }} accessibilityRole="radiogroup">
          {TYPES.map((t) => {
            const on = accountType === t.value
            return (
              <Press
                key={t.value}
                onPress={() => setAccountType(t.value)}
                accessibilityRole="radio"
                accessibilityLabel={`${t.title} account. ${t.text}`}
                accessibilityState={{ checked: on }}
                scaleTo={0.985}
                style={[styles.type, on && styles.typeOn]}
              >
                <IconTile icon={t.icon} size={40} gold={on} />
                <View style={{ flex: 1 }}>
                  <Text variant="h3">{t.title}</Text>
                  <Text variant="caption">{t.text}</Text>
                </View>
                <View style={[styles.radio, on && { backgroundColor: colors.purple, borderColor: colors.purple }]}>{on && <Check size={13} color={colors.white} strokeWidth={3} />}</View>
              </Press>
            )
          })}
        </View>
      </FieldShell>
      <TextField label="Full name" required icon={UserRound} value={form.fullName} onChangeText={set('fullName')} error={errors.fullName} maxLength={100} autoComplete="name" autoCapitalize="words" placeholder="Your name" {...chain.props('fullName')} />
      <TextField label="Email" required icon={Mail} value={form.email} onChangeText={set('email')} error={errors.email} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" placeholder="you@example.com" {...chain.props('email')} />
      {accountType === 'Personal' && (
        <TextField
          label="Username (optional)"
          icon={AtSign}
          value={form.username}
          onChangeText={(v) => set('username')(v.toLowerCase())}
          error={errors.username ?? usernameProblem(username) ?? (checked && !checked.available ? (checked.reason ?? 'That username is taken.') : null)}
          hint={checked?.available ? <Text variant="caption" color={colors.success}>“{username}” is available.</Text> : 'Becomes part of your permanent profile link.'}
          maxLength={30}
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="your-name"
          {...chain.props('username')}
        />
      )}
      <PasswordField label="Password" required icon={Lock} value={form.password} onChangeText={set('password')} error={errors.password} hint="At least 8 characters with a letter and a number. Tap the eye to check what you typed." autoComplete="new-password" textContentType="newPassword" placeholder="Create a password" {...chain.props('password')} />
      <Notice text={error} />
      <Button size="lg" full loading={busy} iconRight={ArrowRight} onPress={() => void submit()}>
        Create {accountType === 'Business' ? 'business' : 'personal'} account
      </Button>
      <Text variant="caption" align="center">
        By creating an account you agree to our{' '}
        <Text variant="caption" color={colors.purple} accessibilityRole="link" onPress={() => router.push('/terms')}>
          Terms
        </Text>{' '}
        and{' '}
        <Text variant="caption" color={colors.purple} accessibilityRole="link" onPress={() => router.push('/privacy')}>
          Privacy Policy
        </Text>
        .
      </Text>
    </AuthShell>
  )
}

const styles = StyleSheet.create({
  type: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.white },
  typeOn: { borderColor: colors.purple, backgroundColor: colors.mist },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: colors.borderStrong, alignItems: 'center', justifyContent: 'center' },
})
