import { WebView } from 'react-native-webview'
import { config } from '@/config'
import { escapeHtml } from '@/lib/files'
import { openUrl } from '@/lib/share'

/** Video player or map. Shown inside a small page of its own, because these services only work in a frame that says which site it is on. */
export function EmbedFrame({ uri, title }: { uri: string; title: string }) {
  const html = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
    <meta name="referrer" content="strict-origin-when-cross-origin">
    <style>html,body,iframe{margin:0;padding:0;width:100%;height:100%;border:0;background:#000}</style></head>
    <body><iframe src="${escapeHtml(uri)}" title="${escapeHtml(title)}" allow="fullscreen; picture-in-picture; encrypted-media" allowfullscreen></iframe></body></html>`
  return (
    <WebView
      source={{ html, baseUrl: config.origin }}
      originWhitelist={['*']}
      style={{ flex: 1, backgroundColor: 'transparent' }}
      allowsFullscreenVideo
      allowsInlineMediaPlayback
      mediaPlaybackRequiresUserAction
      scrollEnabled={false}
      setSupportMultipleWindows={false}
      // Links inside the frame open in the phone's browser instead of replacing it.
      onShouldStartLoadWithRequest={(r) => {
        if (r.isTopFrame === false || r.url === 'about:blank' || r.url.startsWith(config.origin) || r.url.startsWith('data:')) return true
        if (r.navigationType !== 'click') return true
        void openUrl(r.url)
        return false
      }}
    />
  )
}
