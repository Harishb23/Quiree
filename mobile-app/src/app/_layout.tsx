import { useEffect } from 'react'
import { Platform, View } from 'react-native'
import { DefaultTheme, Stack, ThemeProvider, type ErrorBoundaryProps } from 'expo-router'
import { useFonts } from 'expo-font'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular'
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium'
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold'
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold'
import { Inter_800ExtraBold } from '@expo-google-fonts/inter/800ExtraBold'
import { PlayfairDisplay_600SemiBold } from '@expo-google-fonts/playfair-display/600SemiBold'
import { PlayfairDisplay_700Bold } from '@expo-google-fonts/playfair-display/700Bold'
import { CormorantGaramond_600SemiBold } from '@expo-google-fonts/cormorant-garamond/600SemiBold'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { KeyboardProvider } from 'react-native-keyboard-controller'
import { initialWindowMetrics, SafeAreaProvider } from 'react-native-safe-area-context'
import { Button } from '@/components/ui/Button'
import { RefreshCw } from '@/components/ui/icons'
import { LogoMark } from '@/components/ui/Logo'
import { Text } from '@/components/ui/Text'
import { AuthProvider, useAuth } from '@/context/AuthContext'
import { UiProvider } from '@/context/UiContext'
import { useReconnect } from '@/hooks/useReconnect'
import { areaOf } from '@/lib/accounts'
import { colors } from '@/theme'

void SplashScreen.preventAutoHideAsync()

/** Links opened from outside get the start page underneath, so "back" always leads somewhere. */
export const unstable_settings = { anchor: 'index' }

const theme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, primary: colors.purple, background: colors.mist, card: colors.white, text: colors.text, border: colors.border },
}

export default function RootLayout() {
  const [loaded, failed] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
    PlayfairDisplay_600SemiBold,
    PlayfairDisplay_700Bold,
    CormorantGaramond_600SemiBold,
  })
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <KeyboardProvider>
          <ThemeProvider value={theme}>
            <AuthProvider>
              <UiProvider>
                <StatusBar style="dark" />
                <Navigator ready={loaded || !!failed} />
              </UiProvider>
            </AuthProvider>
          </ThemeProvider>
        </KeyboardProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  )
}

function Navigator({ ready }: { ready: boolean }) {
  const { status, user } = useAuth()
  useReconnect()
  const waiting = !ready || status === 'loading'
  useEffect(() => {
    if (!waiting) SplashScreen.hide()
  }, [waiting])
  if (waiting) return null

  const signedIn = status === 'authenticated' && !!user
  const area = signedIn ? areaOf(user) : null
  return (
    <Stack screenOptions={{ headerShown: false, animation: Platform.OS === 'android' ? 'slide_from_right' : 'default', contentStyle: { backgroundColor: colors.mist } }}>
      <Stack.Screen name="index" options={{ animation: 'fade' }} />

      <Stack.Protected guard={!signedIn} redirectTo="index">
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />
        <Stack.Screen name="forgot-password" />
        <Stack.Screen name="reset-password" />
      </Stack.Protected>

      {/* Each account type only ever sees its own area; the API enforces the same split. */}
      <Stack.Protected guard={area === 'personal'} redirectTo="index">
        <Stack.Screen name="personal" options={{ animation: 'fade' }} />
      </Stack.Protected>
      <Stack.Protected guard={area === 'business'} redirectTo="index">
        <Stack.Screen name="manage" options={{ animation: 'fade' }} />
      </Stack.Protected>
      <Stack.Protected guard={area === 'admin'} redirectTo="index">
        <Stack.Screen name="admin" options={{ animation: 'fade' }} />
      </Stack.Protected>

      {/* Open to everyone, signed in or not. */}
      <Stack.Screen name="scan" options={{ animation: 'fade_from_bottom' }} />
    </Stack>
  )
}

export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  useEffect(() => {
    SplashScreen.hide()
  }, [])
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, padding: 28, backgroundColor: colors.white }}>
      <LogoMark size={64} />
      <Text variant="h2" align="center">
        Something went wrong
      </Text>
      <Text variant="small" align="center">
        The app hit an unexpected problem. Nothing you saved is lost.
      </Text>
      <Button icon={RefreshCw} onPress={() => void retry()}>
        Try again
      </Button>
    </View>
  )
}
