import { config } from '@/config'

const PATIENCE_MS = 12000
/** A new version of the website is noticed after this time. */
const FRESH_MS = 10 * 60 * 1000

let kept: { at: number; html: Promise<string> } | null = null

/** The website's start page, which every page of it begins with. */
export function websiteShell(): Promise<string> {
  if (kept && Date.now() - kept.at < FRESH_MS) return kept.html
  const stop = new AbortController()
  const timer = setTimeout(() => stop.abort(), PATIENCE_MS)
  const html = fetch(`${config.origin}/`, { signal: stop.signal, headers: { Accept: 'text/html' } })
    .then((r) => {
      if (!r.ok) throw new Error(`The website answered ${r.status}`)
      return r.text()
    })
    .finally(() => clearTimeout(timer))
  const mine = { at: Date.now(), html }
  kept = mine
  html.catch(() => {
    if (kept === mine) kept = null
  })
  return html
}
