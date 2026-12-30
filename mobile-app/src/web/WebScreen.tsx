import { useRef, useState } from 'react'
import { useIsFocused } from 'expo-router'
import { StyleSheet, View } from 'react-native'
import { KeyboardAvoidingView } from 'react-native-keyboard-controller'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { IconButton } from '@/components/ui/Button'
import { ArrowLeft, Share2, Smartphone } from '@/components/ui/icons'
import { PageClock } from '@/components/ui/PageClock'
import { useBackButton } from '@/components/ui/Portal'
import { Text } from '@/components/ui/Text'
import { colors } from '@/theme'
import type { PageMessage, PageRequest } from './pageScript'
import { WebPage, type WebPageHandle } from './WebPage'

/** The colour the opening scene begins with, so that bar and scene are one. */
const NIGHT = '#58308b'

/** A page of the website as a whole screen of the app: back and share on top, the page below. */
export function WebScreen({ title, request, onMessage, onFail, onShare, onHome, onExit }: {
  title: string
  request: PageRequest
  onMessage: (message: PageMessage) => void
  onFail: () => void
  onShare: () => void
  /** Puts the page on the phone's home screen; left out where that isn't possible. */
  onHome?: () => void
  onExit?: () => void
}) {
  const insets = useSafeAreaInsets()
  const page = useRef<WebPageHandle | null>(null)
  const [ready, setReady] = useState(false)
  // The phone's Back button first goes back inside the page, e.g. from the full profile to the introduction.
  const back = () => (ready && page.current ? page.current.back() : onExit?.())
  // Only once the page is there: until then, and whatever happens to it, Back simply leaves.
  useBackButton(back, useIsFocused() && ready)
  return (
    <View style={styles.screen}>
      <PageClock style="light" />
      <View style={[styles.bar, { paddingTop: insets.top }]}>
        {onExit && <IconButton icon={ArrowLeft} label="Back" color={colors.white} onPress={back} />}
        <Text numberOfLines={1} weight="semibold" color={colors.white} style={{ flex: 1, textAlign: 'center' }}>
          {title}
        </Text>
        {onHome && <IconButton icon={Smartphone} label="Add to Home Screen" color={colors.white} onPress={onHome} />}
        <IconButton icon={Share2} label="Share this page" color={colors.white} onPress={onShare} />
      </View>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <WebPage
        style={{ flex: 1 }}
        request={request}
        handleRef={page}
        onFail={onFail}
        onMessage={(m) => {
          if (m.t === 'ready') setReady(true)
          if (m.t === 'leave') onExit?.()
          else if (m.t === 'home') onHome?.()
          else onMessage(m)
        }}
      />
      </KeyboardAvoidingView>
      <View style={{ height: insets.bottom, backgroundColor: NIGHT }} />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: NIGHT },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 8, paddingBottom: 4, backgroundColor: NIGHT },
})
