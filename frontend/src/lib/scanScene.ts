import { initials } from './format'
import { prefersReducedMotion } from './motion'

/**
 * The opening scene of a profile (index.html, styles/_scan-scene.scss). index.html shows it before the app has
 * arrived; the page ends it. `html[data-scan]`: on (things circle) → meet (they become the owner) → open (the owner
 * moves to their place on the page) → gone; or off (just away). `html[data-scan-kind='shop']`: a business, with a shop
 * front whose doors open (styles/_shop-scene.scss).
 */
const SHOW_MS = 1100
const MEET_MS = 1350
/** The page is put together behind the scene before its owner moves there. */
const SETTLE_MS = 70
const OPEN_MS = 900
const FADE_MS = 260
const PHOTO_PATIENCE_MS = 1500

export interface Owner {
  name: string
  line?: string | null
  photoUrl?: string | null
}

const root = document.documentElement
const scene = () => document.getElementById('scan-scene')
const part = (name: string) => scene()?.querySelector<HTMLElement>(name)
const wait = (ms: number) => new Promise<void>((done) => window.setTimeout(done, ms))

let since = 0
let timer = 0

export const isScanSceneOn = () => !!scene() && root.dataset.scan === 'on'

/** Shows the scene of a person, or keeps it when it is already there. A business has its own from index.html on. */
export function showScanScene() {
  if (!scene() || root.dataset.scan === 'on') return
  window.clearTimeout(timer)
  part('.q-open-face > span')?.replaceChildren()
  since = performance.now()
  delete root.dataset.scanKind
  root.dataset.scan = 'on'
}

function gone(after: number) {
  window.clearTimeout(timer)
  timer = window.setTimeout(() => delete root.dataset.scan, after)
}

/** Nothing to open, e.g. an unknown profile, or the visitor leaves while it still plays. */
export function hideScanScene() {
  if (root.dataset.scan !== 'on' && root.dataset.scan !== 'meet') return
  root.dataset.scan = 'off'
  gone(prefersReducedMotion() ? 0 : FADE_MS)
}

/** The photo when it arrives in time, otherwise the initials. */
async function faceOf({ name, photoUrl }: Owner): Promise<Node> {
  const letters = document.createTextNode(initials(name.replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ').trim() || name))
  if (!photoUrl) return letters
  const photo = new Image()
  photo.alt = ''
  photo.src = photoUrl
  const arrived = await Promise.race([photo.decode().then(() => true, () => false), wait(PHOTO_PATIENCE_MS)])
  return arrived ? photo : letters
}

/** Middle and size of an element as laid out, whatever its own entrance animation does to it just now. */
function placeOf(el: HTMLElement) {
  let x = el.offsetWidth / 2 - window.scrollX
  let y = el.offsetHeight / 2 - window.scrollY
  for (let e: HTMLElement | null = el; e; e = e.offsetParent as HTMLElement | null) {
    x += e.offsetLeft
    y += e.offsetTop
  }
  return { x, y, size: el.offsetWidth }
}

function open() {
  if (root.dataset.scan !== 'meet') return
  const el = scene()
  const face = part('.q-open-face')
  if (!el || !face) return gone(0)
  const box = face.getBoundingClientRect()
  const from = { x: box.left + box.width / 2, y: box.top + box.height / 2 }
  const target = document.querySelector<HTMLElement>('[data-opening-face]')
  const to = target ? placeOf(target) : { ...from, size: box.width * 1.3 }
  const set = (name: string, value: string) => el.style.setProperty(name, value)
  set('--from-x', `${from.x}px`)
  set('--from-y', `${from.y}px`)
  set('--reach', `${2.1 * Math.hypot(Math.max(from.x, window.innerWidth - from.x), Math.max(from.y, window.innerHeight - from.y))}px`)
  set('--to-dx', `${to.x - from.x}px`)
  set('--to-dy', `${to.y - from.y}px`)
  set('--to-scale', String(to.size / (box.width || 1)))
  root.dataset.scan = 'open'
  gone(OPEN_MS)
}

/**
 * Introduces the owner and opens the page. Resolves when the page should be shown (still behind the scene): at once
 * without a scene. The scene is seen for a moment even on a fast connection; the photo is fetched meanwhile.
 */
export async function openScanScene(owner: Owner, stillWanted: () => boolean = () => true) {
  if (!isScanSceneOn()) return
  const calm = prefersReducedMotion()
  const [face] = await Promise.all([faceOf(owner), calm ? undefined : wait(SHOW_MS - (performance.now() - since))])
  if (!stillWanted() || root.dataset.scan !== 'on') return
  if (calm) return gone(0)

  part('.q-open-face > span')?.replaceChildren(face)
  part('.q-open-text > strong')?.replaceChildren(owner.name)
  part('.q-open-text > em')?.replaceChildren(owner.line ?? '')
  root.dataset.scan = 'meet'
  await wait(MEET_MS)
  if (stillWanted()) window.setTimeout(open, SETTLE_MS)
}
