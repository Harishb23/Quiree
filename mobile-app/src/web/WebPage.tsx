import { useEffect, useMemo, useRef, useState, type ComponentRef, type RefObject } from 'react'
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native'
import { WebView } from 'react-native-webview'
import { config } from '@/config'
import { openUrl } from '@/lib/share'
import { readMessage, staysInPage, withPage, type PageMessage, type PageRequest } from './pageScript'
import { websiteShell } from './shell'

/** After this time without a finished page the app shows its own version instead. */
const PATIENCE_MS = 15000

export interface WebPageHandle {
  /** One step back inside the page; it answers with `leave` when there is none. */
  back: () => void
}

/** A page of the website, filled with the details given in `request`. Changing `request` loads it again. */
export function WebPage({ request, onMessage, onFail, handleRef, style }: {
  /** Keep the same object while nothing changes. */
  request: PageRequest
  onMessage?: (message: PageMessage) => void
  /** It can't be shown: no internet, or the website didn't answer. */
  onFail: () => void
  handleRef?: RefObject<WebPageHandle | null>
  style?: StyleProp<ViewStyle>
}) {
  const view = useRef<ComponentRef<typeof WebView>>(null)
  const [page, setPage] = useState<{ of: PageRequest; html: string } | null>(null)
  const [seen, setSeen] = useState<PageRequest | null>(null)
  const ready = useRef(false)
  /** Counts how often the phone closed the page to save memory, e.g. while another app was in front. */
  const [closed, setClosed] = useState(0)
  const fail = useRef(onFail)
  useEffect(() => {
    fail.current = onFail
  })

  useEffect(() => {
    let cancelled = false
    ready.current = false
    const giveUp = () => {
      if (!cancelled && !ready.current) fail.current()
    }
    websiteShell()
      .then((shell) => withPage(shell, request))
      .then((html) => (html ? !cancelled && setPage({ of: request, html }) : giveUp()), giveUp)
    const timer = setTimeout(giveUp, PATIENCE_MS)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [request])

  // It gets the same time again after it was closed.
  useEffect(() => {
    if (!closed) return
    const timer = setTimeout(() => {
      if (!ready.current) fail.current()
    }, PATIENCE_MS)
    return () => clearTimeout(timer)
  }, [closed])

  function onClosed() {
    if (!ready.current || closed >= 3) return fail.current()
    ready.current = false
    setSeen(null)
    setClosed(closed + 1)
  }

  useEffect(() => {
    if (!handleRef) return
    handleRef.current = { back: () => view.current?.injectJavaScript('window.quireeBack && window.quireeBack(); true;') }
    return () => {
      handleRef.current = null
    }
  }, [handleRef])

  const source = useMemo(() => page && { html: page.html, baseUrl: `${config.origin}${page.of.path}` }, [page])
  if (!source || !page) return <View style={style} />
  return (
    <View style={style}>
      <WebView
        key={closed}
        ref={view}
        source={source}
        originWhitelist={['*']}
        // Nothing white flashes up before the page has something to show.
        style={[StyleSheet.absoluteFill, { backgroundColor: 'transparent', opacity: seen === page.of ? 1 : 0 }]}
        textZoom={100}
        overScrollMode="never"
        allowsFullscreenVideo
        allowsInlineMediaPlayback
        setSupportMultipleWindows={false}
        onMessage={(e) => {
          const message = readMessage(e.nativeEvent.data)
          if (!message) return
          if (message.t === 'seen') setSeen(page.of)
          if (message.t === 'ready') ready.current = true
          onMessage?.(message)
        }}
        onShouldStartLoadWithRequest={(r) => {
          if (r.isTopFrame === false || staysInPage(r.url, config.origin)) return true
          void openUrl(r.url)
          return false
        }}
        onError={() => fail.current()}
        onRenderProcessGone={onClosed}
        onContentProcessDidTerminate={onClosed}
      />
    </View>
  )
}
