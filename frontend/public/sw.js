/* Quiree service worker — makes public profiles installable and available offline after a visit. */
const VERSION = 'v3'
const STATIC_CACHE = `prolink-static-${VERSION}`
const RUNTIME_CACHE = `prolink-runtime-${VERSION}`

// Address of the API when it is not this website's own (see serviceWorkerUrl in src/lib/pwa.ts).
const API_ORIGIN = new URL(self.location.href).searchParams.get('api')

// Fetched again whenever this file changes, so new icons replace the saved ones. Don't raise VERSION for
// that: it also deletes the page files and profiles that visitors saved for offline use.
// Icons last changed: 2026-12-28.
const ICONS = ['/icons/icon-192.png', '/icons/icon-512.png', '/icons/icon-maskable-512.png']

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(ICONS.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.endsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

async function networkFirst(request) {
  const cache = await caches.open(RUNTIME_CACHE)
  try {
    const response = await fetch(request)
    if (response.ok) cache.put(request, response.clone())
    return response
  } catch (err) {
    const cached = await cache.match(request)
    if (cached) return cached
    throw err
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request)
  if (cached) return cached
  const response = await fetch(request)
  if (response.ok) {
    const cache = await caches.open(STATIC_CACHE)
    cache.put(request, response.clone())
  }
  return response
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (API_ORIGIN && url.origin === API_ORIGIN) {
    if (url.pathname.startsWith('/api/public/') && !url.pathname.endsWith('/vcard')) {
      event.respondWith(networkFirst(request))
    } else if (url.pathname.startsWith('/uploads/')) {
      // Asked for with CORS, otherwise the answer can't be checked and saved. Without it: the plain request.
      event.respondWith(cacheFirst(new Request(request.url, { mode: 'cors', credentials: 'omit', cache: 'reload' })).catch(() => fetch(request)))
    }
    return
  }
  if (url.origin !== self.location.origin) return

  // Public profile and "My QR" pages: always try fresh content first, fall back to the last copy offline.
  if (request.mode === 'navigate' && (url.pathname.startsWith('/p/') || url.pathname.startsWith('/q/'))) {
    event.respondWith(networkFirst(request))
    return
  }

  // Only public, non-personal API data is cached (never authenticated owner endpoints).
  if (url.pathname.startsWith('/api/public/') && !url.pathname.endsWith('/vcard')) {
    event.respondWith(networkFirst(request))
    return
  }

  if (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/icons/') || url.pathname.startsWith('/uploads/')) {
    event.respondWith(cacheFirst(request))
  }
})
