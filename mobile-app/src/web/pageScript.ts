/**
 * The website's own page of a profile or business, shown inside the app. The app has the details already (or a design
 * that isn't in use yet), so it hands them to the page; what the page wants to do outside itself, it asks the app for.
 */
export interface PageRequest {
  /** Where the website shows it, e.g. /p/asha-raman. */
  path: string
  /** What the page asks the server for, e.g. /api/public/asha-raman … */
  api: string
  /** … and the answer. */
  data: unknown
  /** Nothing is sent to the server. */
  preview?: boolean
  /** Straight to the finished design: no opening scene, no introduction. */
  quiet?: boolean
  /** The phone can put the page on its home screen. */
  home?: boolean
}

export type PageMessage =
  | { t: 'seen' }
  | { t: 'ready' }
  | { t: 'height'; height: number }
  | { t: 'event'; body: Record<string, unknown> }
  | { t: 'save'; modeId: string | null }
  | { t: 'share'; url?: string; title?: string }
  | { t: 'go'; to: string }
  | { t: 'home' }
  | { t: 'leave' }

/** Text that can stand inside a <script> without ending it. */
const literal = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029')

// Runs in the page before anything else does. Plain JavaScript as text: the app's own code is packed for the phone,
// not for a page. Kept as a real function so that the tests can run it.
const RUNNER = `function (D) {
  var post = function (m) { if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(JSON.stringify(m)) }
  var set = function (o, k, v) { try { Object.defineProperty(o, k, { configurable: true, get: function () { return v } }) } catch (e) {} }
  // Already an app: "Add to home screen" is the app's own, where the phone can do it. Sharing uses the phone's own sheet.
  set(navigator, 'standalone', true)
  if (D.home && !D.quiet) window.quireeAddHome = function () { post({ t: 'home' }) }
  set(navigator, 'share', function (s) { post({ t: 'share', url: s && s.url, title: s && s.title }); return Promise.resolve() })

  var Real = window.XMLHttpRequest
  function answer(method, url, body) {
    var path
    try { path = new URL(url, location.href).pathname } catch (e) { return }
    if (path.indexOf('/api/') !== 0) return
    if (method === 'GET') return path === D.api ? D.data : undefined
    if (/\\/events$/.test(path)) {
      if (!D.preview) { try { post({ t: 'event', body: JSON.parse(body) }) } catch (e) {} }
      return {}
    }
    if (D.preview) return { id: 'preview', message: 'This is only a preview, so nothing was sent.' }
  }
  function Asked() {
    var x = new Real(), method, url, open = x.open, send = x.send
    x.open = function (m, u) { method = String(m).toUpperCase(); url = u; return open.apply(x, arguments) }
    x.send = function (body) {
      var a = answer(method, url, body)
      if (a === undefined) return send.apply(x, arguments)
      var text = JSON.stringify(a)
      setTimeout(function () {
        set(x, 'readyState', 4); set(x, 'status', 200); set(x, 'statusText', 'OK')
        set(x, 'responseText', text); set(x, 'response', x.responseType === 'json' ? a : text); set(x, 'responseURL', String(url))
        x.getAllResponseHeaders = function () { return 'content-type: application/json\\r\\n' }
        ;['readystatechange', 'load', 'loadend'].forEach(function (n) { x.dispatchEvent(new Event(n)) })
      }, 0)
    }
    return x
  }
  Asked.prototype = Real.prototype
  window.XMLHttpRequest = Asked

  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href]')
    if (!a) return
    var u
    try { u = new URL(a.getAttribute('href'), location.href) } catch (x) { return }
    if (/\\/vcard$/.test(u.pathname)) {
      // The page would say that a file was downloaded; here the contacts app opens instead.
      e.preventDefault(); e.stopPropagation()
      return post({ t: 'save', modeId: u.searchParams.get('modeId') })
    }
    if (u.origin !== location.origin || u.pathname === location.pathname || u.pathname.indexOf('/uploads/') === 0) return
    e.preventDefault(); e.stopPropagation()
    post({ t: 'go', to: u.pathname + u.search })
  }, true)

  window.quireeBack = function () {
    if (history.state && history.state.idx > 0) history.back()
    else post({ t: 'leave' })
  }

  // The app's own bar is above the page already, and its strip below, so the page must not leave room for
  // the phone's clock and its navigation bar.
  function noClock(list) {
    for (var i = 0; list.cssRules && i < list.cssRules.length; i++) {
      var text = list.cssRules[i].cssText
      if (!/safe-area-inset-(top|bottom)/.test(text)) continue
      list.deleteRule(i)
      list.insertRule(text.replace(/env\\(\\s*safe-area-inset-(?:top|bottom)[^)]*\\)/g, '0px'), i)
    }
  }
  document.addEventListener('load', function (e) {
    if (e.target && e.target.sheet) { try { noClock(e.target.sheet) } catch (x) {} }
  }, true)

  var stage = 0
  function look() {
    if (D.quiet) { var s = document.getElementById('scan-scene'); if (s) s.remove() }
    if (stage === 0 && document.querySelector('#root h1')) {
      stage = 1
      var b = D.quiet && [].slice.call(document.querySelectorAll('#root button')).filter(function (n) { return /View Full Profile/.test(n.textContent) })[0]
      if (b) b.click()
      setTimeout(function () {
        if (b) [].slice.call(document.querySelectorAll('#root header button')).forEach(function (n) { if (/^\\s*Intro\\s*$/.test(n.textContent)) n.closest('header').style.display = 'none' })
        post({ t: 'ready' })
        if (!D.quiet || !window.ResizeObserver) return
        new ResizeObserver(function () { post({ t: 'height', height: document.documentElement.scrollHeight }) }).observe(document.body)
      }, b ? 900 : 0)
      watch.disconnect()
    }
  }
  var watch = new MutationObserver(look)
  watch.observe(document, { childList: true, subtree: true })
  document.addEventListener('DOMContentLoaded', function () { post({ t: 'seen' }) })
}`

export const pageScript = (request: PageRequest) => `;(${RUNNER})(${literal(request)});`

/** The website's start page with our part in front of everything else in it. Null when it isn't that page. */
export function withPage(html: string, request: PageRequest): string | null {
  const head = /<head[^>]*>/i.exec(html)
  if (!head || !/id="root"/.test(html)) return null
  const at = head.index + head[0].length
  return `${html.slice(0, at)}<script>${pageScript(request)}</script>${html.slice(at)}`
}

export function readMessage(text: string): PageMessage | null {
  try {
    const m = JSON.parse(text) as PageMessage
    return m && typeof m.t === 'string' ? m : null
  } catch {
    return null
  }
}

/** Links to other apps and websites leave the page; everything of the website itself and what is embedded stays. */
export function staysInPage(url: string, origin: string): boolean {
  return url === origin || url.startsWith(`${origin}/`) || /^(about:|data:|blob:)/.test(url)
}

/** Pictures that are still on the phone only; the website can't show those. */
export const isOnPhone = (url: string | null | undefined) => !!url && /^(file|content|blob|data|ph|assets-library):/.test(url)

/** Something in these details is a picture that is still on the phone only. */
export const hasPhonePictures = (details: unknown) => /"(file|content|blob|data|ph|assets-library):/.test(JSON.stringify(details))
