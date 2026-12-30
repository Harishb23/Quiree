import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { router } from 'expo-router'
import { getErrorMessage } from '@/api/client'
import { AuthShell } from '@/components/AuthShell'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { PasswordField } from '@/components/ui/Field'
import { ArrowRight, KeyRound, Lock, QrCode } from '@/components/ui/icons'
import { Notice } from '@/components/ui/Notice'
import { Text } from '@/components/ui/Text'
import { useAuth } from '@/context/AuthContext'
import { useSavedQr } from '@/lib/savedQr'
import { colors } from '@/theme'
import type { CurrentUser } from '@/types/api'

/**
 * For someone whose sign-in ran out. Only the password is missing, and their QR code can be shown without it.
 */
export function WelcomeBackScreen({ person }: { person: CurrentUser }) {
  const { login, forget } = useAuth()
  const qr = useSavedQr()
  const [password, setPassword] = useState('')
  const [wrong, setWrong] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit() {
    if (!password) return setWrong('Enter your password.')
    setBusy(true)
    setError(null)
    try {
      await login(person.email, password)
    } catch (e) {
      setError(getErrorMessage(e))
      setBusy(false)
    }
  }

  return (
    <AuthShell
      back={false}
      title={`Welcome back, ${person.fullName.split(' ')[0]}`}
      subtitle="For your safety, please sign in again."
      below={
        <View style={{ alignItems: 'center', gap: 14 }}>
          {qr && (
            <Button variant="secondary" full icon={QrCode} onPress={() => router.push(`/q/${qr.slug}` as never)}>
              Show my QR code
            </Button>
          )}
          <Button variant="ghost" onPress={forget}>
            {`Not ${person.fullName.split(' ')[0]}? Use another account`}
          </Button>
        </View>
      }
    >
      <View style={styles.person}>
        <Avatar name={person.fullName} src={person.photoUrl} size={54} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text variant="h3" numberOfLines={1}>
            {person.fullName}
          </Text>
          <Text variant="small" numberOfLines={1}>
            {person.email}
          </Text>
        </View>
      </View>
      <Notice text={error} />
      {person.hasPassword ? (
        <>
          <PasswordField
            label="Password"
            icon={Lock}
            value={password}
            onChangeText={(v) => {
              setPassword(v)
              setWrong(null)
            }}
            error={wrong}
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
        </>
      ) : (
        <>
          <Text variant="small">You signed up with Google on the website. Set a password once, and you can sign in here with your email.</Text>
          <Button size="lg" full icon={KeyRound} onPress={() => router.push('/forgot-password')}>
            Set a password
          </Button>
        </>
      )}
    </AuthShell>
  )
}

const styles = StyleSheet.create({
  person: { flexDirection: 'row', alignItems: 'center', gap: 14 },
})
