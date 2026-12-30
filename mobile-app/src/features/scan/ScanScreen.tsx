import { useEffect, useRef, useState } from 'react'
import { AppState, Linking, Platform, StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { router, useIsFocused } from 'expo-router'
import { Camera, CameraView, useCameraPermissions } from 'expo-camera'
import * as ImagePicker from 'expo-image-picker'
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated'
import { Button, IconButton } from '@/components/ui/Button'
import { ArrowLeft, Flashlight, FlashlightOff, History, Image, ScanLine } from '@/components/ui/icons'
import { PageClock } from '@/components/ui/PageClock'
import { Press } from '@/components/ui/Press'
import { goBack, Screen } from '@/components/ui/Screen'
import { EmptyState } from '@/components/ui/Feedback'
import { Text } from '@/components/ui/Text'
import { config } from '@/config'
import { useUi } from '@/context/UiContext'
import { haptics } from '@/lib/haptics'
import { scanTarget } from '@/lib/scan'
import { openUrl } from '@/lib/share'
import { displayUrl, isValidWebLink } from '@/lib/url'
import { colors, GUTTER } from '@/theme'

const WINDOW = 252

/** Scans a profile or business code with the camera, or finds one in a saved picture. */
export function ScanScreen() {
  const ui = useUi()
  const insets = useSafeAreaInsets()
  const focused = useIsFocused()
  const [permission, ask] = useCameraPermissions()
  const [torch, setTorch] = useState(false)
  const [broken, setBroken] = useState(false)
  const [reading, setReading] = useState(false)
  // The camera reports the same code many times a second; only one is handled at a time.
  const handling = useRef(false)

  // Coming back to this screen (or to the app from its settings) starts scanning again.
  useEffect(() => {
    if (focused) handling.current = false
  }, [focused])
  useEffect(() => {
    if (Platform.OS === 'web') return
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') void Camera.getCameraPermissionsAsync().then((p) => p.granted && !permission?.granted && void ask())
    })
    return () => sub.remove()
  }, [permission?.granted, ask])

  async function handle(text: string) {
    if (handling.current) return
    handling.current = true
    const target = scanTarget(text)
    if (target) {
      haptics.success()
      setTorch(false)
      router.push(target as never)
      return
    }
    // Any other web address is only opened after the user has seen it.
    if (/^https?:\/\//i.test(text.trim()) && isValidWebLink(text.trim())) {
      if (await ui.confirm({ title: 'Open this link?', message: `This isn’t a ${config.appName} code. It leads to ${displayUrl(text.trim())}`, confirmLabel: 'Open link' })) await openUrl(text.trim())
    } else {
      await ui.confirm({ title: `Not a ${config.appName} code`, message: 'This code doesn’t lead to a profile or business.', confirmLabel: 'Scan again', cancelLabel: 'Close' })
    }
    // A moment to move the camera away before the same code is read again.
    setTimeout(() => (handling.current = false), 700)
  }

  async function fromGallery() {
    setReading(true)
    try {
      const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] })
      if (picked.canceled) return
      const [found] = await Camera.scanFromURLAsync(picked.assets[0]!.uri, ['qr'])
      if (found) await handle(found.data)
      else ui.toast.error('No QR code found in that picture. Try one where the code is larger.')
    } catch {
      ui.toast.error('That picture couldn’t be read. Try another one.')
    } finally {
      setReading(false)
    }
  }

  const recent = () => router.push('/recent')
  const gallery = (
    <Button variant="secondary" icon={Image} loading={reading} onPress={() => void fromGallery()}>
      Choose a picture
    </Button>
  )
  if (!permission?.granted || broken)
    return (
      <Screen title="Scan a code" back="/">
        {permission && (
          <EmptyState
            icon={ScanLine}
            title={broken ? 'The camera couldn’t start' : 'Use your camera to scan'}
            text={broken ? 'Another app may be using it. You can still scan a picture of the code.' : permission.canAskAgain ? `${config.appName} only uses the camera while this screen is open.` : `Camera access is turned off. Turn it on for ${config.appName} in your phone’s settings.`}
            action={
              <View style={{ gap: 10, alignSelf: 'stretch' }}>
                {broken ? (
                  <Button onPress={() => setBroken(false)}>Try again</Button>
                ) : (
                  <Button onPress={() => void (permission.canAskAgain || Platform.OS === 'web' ? ask() : Linking.openSettings())}>{permission.canAskAgain ? 'Allow camera' : 'Open settings'}</Button>
                )}
                {gallery}
                <Button variant="ghost" icon={History} onPress={recent}>
                  Recently opened
                </Button>
              </View>
            }
          />
        )}
      </Screen>
    )

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <PageClock style="light" />
      {focused && (
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          enableTorch={torch}
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={({ data }) => void handle(data)}
          onMountError={() => setBroken(true)}
        />
      )}
      <View style={styles.shade} />
      <View style={styles.middle}>
        <View style={styles.shade} />
        <Finder />
        <View style={styles.shade} />
      </View>
      <View style={[styles.shade, styles.bottom, { paddingBottom: insets.bottom + 26 }]}>
        <View style={{ gap: 5 }}>
          <Text variant="h3" align="center" color={colors.white}>
            Point at a {config.appName} code
          </Text>
          <Text variant="small" align="center" color="rgba(255,255,255,0.78)">
            It opens by itself. People’s cards and shops both work.
          </Text>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 26 }}>
          <Round icon={Image} label="Gallery" hint="Scan a saved picture" busy={reading} onPress={() => void fromGallery()} />
          <Round icon={torch ? FlashlightOff : Flashlight} label={torch ? 'Light off' : 'Light on'} hint={torch ? 'Turn the light off' : 'Turn the light on'} onPress={() => setTorch(!torch)} />
          <Round icon={History} label="Recent" hint="Recently opened profiles and shops" onPress={recent} />
        </View>
      </View>
      <IconButton icon={ArrowLeft} label="Back" color={colors.white} onPress={() => goBack('/')} style={[styles.back, { top: insets.top + 8 }]} />
    </View>
  )
}

/** The clear square with gold corners and a slowly moving line. */
function Finder() {
  const still = useReducedMotion()
  const y = useSharedValue(0)
  useEffect(() => {
    if (still) return
    y.set(withRepeat(withTiming(1, { duration: 2100, easing: Easing.inOut(Easing.quad) }), -1, true))
    return () => cancelAnimation(y)
  }, [still, y])
  const line = useAnimatedStyle(() => ({ transform: [{ translateY: 16 + y.value * (WINDOW - 34) }] }))
  return (
    <View style={{ width: WINDOW, height: WINDOW }} accessible accessibilityLabel="Hold the QR code inside this square">
      <View style={[styles.corner, { left: 0, top: 0, borderLeftWidth: 4, borderTopWidth: 4, borderTopLeftRadius: 22 }]} />
      <View style={[styles.corner, { right: 0, top: 0, borderRightWidth: 4, borderTopWidth: 4, borderTopRightRadius: 22 }]} />
      <View style={[styles.corner, { left: 0, bottom: 0, borderLeftWidth: 4, borderBottomWidth: 4, borderBottomLeftRadius: 22 }]} />
      <View style={[styles.corner, { right: 0, bottom: 0, borderRightWidth: 4, borderBottomWidth: 4, borderBottomRightRadius: 22 }]} />
      {!still && <Animated.View style={[styles.beam, line]} />}
    </View>
  )
}

function Round({ icon: Icon, label, hint, busy = false, onPress }: { icon: typeof Image; label: string; hint: string; busy?: boolean; onPress: () => void }) {
  return (
    <Press onPress={onPress} disabled={busy} accessibilityLabel={hint} style={{ alignItems: 'center', gap: 7, opacity: busy ? 0.5 : 1 }}>
      <View style={styles.round}>
        <Icon size={23} color={colors.white} />
      </View>
      <Text variant="caption" color={colors.white}>
        {label}
      </Text>
    </Press>
  )
}

const SHADE = 'rgba(20, 8, 32, 0.58)'
const styles = StyleSheet.create({
  shade: { flex: 1, backgroundColor: SHADE },
  middle: { flexDirection: 'row', height: WINDOW },
  bottom: { flex: 1.35, justifyContent: 'space-between', paddingTop: 26, paddingHorizontal: GUTTER },
  corner: { position: 'absolute', width: 44, height: 44, borderColor: colors.gold },
  beam: { position: 'absolute', left: 18, right: 18, height: 2, borderRadius: 1, backgroundColor: colors.gold, boxShadow: '0 0 14px rgba(212,169,79,0.9)' },
  round: { width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.18)' },
  back: { position: 'absolute', left: GUTTER, backgroundColor: 'rgba(20,8,32,0.5)' },
})
