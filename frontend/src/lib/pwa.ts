import { useEffect, useState } from 'react'
import { config } from '../config'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

// Captured as early as possible: browsers fire this once, possibly before React mounts the page.
let deferredPrompt: BeforeInstallPromptEvent | null = null
const listeners = new Set<() => void>()

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferredPrompt = e as BeforeInstallPromptEvent
    listeners.forEach((l) => l())
  })
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null
    listeners.forEach((l) => l())
  })
}

export function isIos(): boolean {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent
  // iPadOS 13+ reports itself as Mac; detect touch support to tell them apart.
  return /iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1)
}

export function isStandalone(): boolean {
  if (typeof window === 'undefined') return false
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  )
}

/** Set by the Quiree app when it shows one of these pages: the app puts the icon on the home screen itself. */
const appInstall = () => (typeof window === 'undefined' ? undefined : (window as { quireeAddHome?: () => void }).quireeAddHome)

export type InstallSupport = 'prompt' | 'ios' | 'manual' | 'installed'

/** Exposes the best available "Add to Home Screen" path for the current browser. */
export function useInstallPrompt() {
  const [, force] = useState(0)

  useEffect(() => {
    const update = () => force((n) => n + 1)
    listeners.add(update)
    return () => {
      listeners.delete(update)
    }
  }, [])

  const support: InstallSupport = appInstall() ? 'prompt' : isStandalone() ? 'installed' : deferredPrompt ? 'prompt' : isIos() ? 'ios' : 'manual'

  async function promptInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
    const byApp = appInstall()
    if (byApp) {
      byApp()
      // The app tells the visitor itself how it went.
      return 'dismissed'
    }
    if (!deferredPrompt) return 'unavailable'
    const event = deferredPrompt
    await event.prompt()
    const { outcome } = await event.userChoice
    deferredPrompt = null
    force((n) => n + 1)
    return outcome
  }

  return { support, promptInstall }
}

/** The service worker is a plain file, so it is told here where the API is when that is another address. */
export const serviceWorkerUrl = (apiOrigin: string) => (apiOrigin ? `/sw.js?api=${encodeURIComponent(apiOrigin)}` : '/sw.js')

/** Fills in the website's address: in a manifest from another address, "/p/name" would mean a page over there. */
export function manifestForSite(manifest: Record<string, unknown>): string {
  const at = (url: unknown) => (typeof url === 'string' ? new URL(url, window.location.origin).href : url)
  const icons = Array.isArray(manifest.icons) ? manifest.icons.map((i: { src: string }) => ({ ...i, src: at(i.src) })) : undefined
  return JSON.stringify({ ...manifest, id: at(manifest.id), start_url: at(manifest.start_url), scope: at(manifest.scope), icons })
}

/** The manifest link to use. One on the API's own address is loaded and adjusted first (null until then). */
function useManifestHref(link: string | null): string | null {
  const external = !!link && !!config.apiOrigin && link.startsWith(config.apiOrigin)
  const [adjusted, setAdjusted] = useState<string | null>(null)
  useEffect(() => {
    if (!external || !URL.createObjectURL) return
    let gone = false
    let url: string | undefined
    fetch(link)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((manifest) => {
        if (gone) return
        url = URL.createObjectURL(new Blob([manifestForSite(manifest)], { type: 'application/manifest+json' }))
        setAdjusted(url)
      })
      .catch(() => {
        /* installing is optional - the page works without a manifest */
      })
    return () => {
      gone = true
      if (url) URL.revokeObjectURL(url)
      setAdjusted(null)
    }
  }, [external, link])
  return external ? adjusted : link
}

/**
 * Points the document at the per-profile manifest (start_url = the permanent profile URL)
 * and registers the service worker. Cleans up when leaving the public profile.
 */
export function usePublicProfilePwa(manifestLink: string | null, appTitle: string) {
  const manifestHref = useManifestHref(manifestLink)
  useEffect(() => {
    if (!manifestHref) return
    const created: HTMLElement[] = []
    const upsert = (selector: string, create: () => HTMLElement) => {
      const existing = document.head.querySelector(selector)
      if (existing) existing.remove()
      const el = create()
      document.head.appendChild(el)
      created.push(el)
    }
    upsert('link[rel="manifest"]', () => Object.assign(document.createElement('link'), { rel: 'manifest', href: manifestHref }))
    upsert('meta[name="apple-mobile-web-app-title"]', () =>
      Object.assign(document.createElement('meta'), { name: 'apple-mobile-web-app-title', content: appTitle }),
    )

    if ('serviceWorker' in navigator && window.isSecureContext) {
      navigator.serviceWorker.register(serviceWorkerUrl(config.apiOrigin), { scope: '/' }).catch(() => {
        /* PWA features are progressive - the profile works without them */
      })
    }
    return () => created.forEach((el) => el.remove())
  }, [manifestHref, appTitle])
}

/** Manifest of a business page, made in the browser: the server has one for personal profiles only. */
export function businessManifest(name: string, path: string): string {
  const at = (url: string) => new URL(url, window.location.origin).href
  const icon = (file: string, size: string, purpose: string) => ({ src: at(`/icons/${file}`), sizes: size, type: 'image/png', purpose })
  const manifest = {
    id: at(path),
    name,
    short_name: name.length > 14 ? (name.split(/\s+/)[0] ?? name) : name,
    start_url: at(path),
    scope: at(path),
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#6b3fa0',
    icons: [icon('icon-192.png', '192x192', 'any'), icon('icon-512.png', '512x512', 'any'), icon('icon-maskable-512.png', '512x512', 'maskable')],
  }
  return JSON.stringify(manifest)
}

export type BrowserKind = 'ios' | 'in-app' | 'samsung' | 'chrome' | 'other'

/** Which "Add to Home Screen" instructions apply. In-app viewers (QR scanners, social apps) cannot install at all. */
export function detectBrowser(ua: string = typeof navigator === 'undefined' ? '' : navigator.userAgent): BrowserKind {
  if (/; wv\)|FBAN|FBAV|Instagram|Line\/|GSA\/|WhatsApp|MicroMessenger|Snapchat/i.test(ua)) return 'in-app'
  if (isIos()) return 'ios'
  if (/SamsungBrowser/i.test(ua)) return 'samsung'
  if (/Android/i.test(ua) && /Chrome\//i.test(ua)) return 'chrome'
  return 'other'
}
