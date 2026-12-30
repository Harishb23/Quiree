import { useEffect } from 'react'
import { whenIdle } from '../lib/idle'

/** Gives the page itself time to load first. */
const HEAD_START_MS = 1500

/**
 * Fetches the code of pages people are likely to open next, once the browser has nothing else to do, so
 * changing pages doesn't have to wait for it. Not on slow connections or when data is to be saved.
 */
export function usePreload(pages: (() => Promise<unknown>)[]) {
  useEffect(() => {
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }
    if (connection?.saveData || connection?.effectiveType?.includes('2g')) return
    // A page that can't be fetched now is simply fetched when it is opened.
    return whenIdle(() => pages.forEach((load) => void load().catch(() => {})), HEAD_START_MS)
  }, [pages])
}
