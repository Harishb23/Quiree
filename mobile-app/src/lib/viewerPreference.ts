import AsyncStorage from '@react-native-async-storage/async-storage'

/** Remembers which profile mode(s) a viewer chose, per public profile, on this phone only. */
const PREFIX = 'quiree.viewer.'

export interface ViewerPreference {
  modeIds: string[]
  savedAt: string
}

export const viewerPreference = {
  key: (slug: string) => `${PREFIX}${slug.toLowerCase()}`,

  async load(slug: string): Promise<ViewerPreference | null> {
    try {
      const raw = await AsyncStorage.getItem(this.key(slug))
      if (!raw) return null
      const parsed = JSON.parse(raw) as Partial<ViewerPreference>
      if (!Array.isArray(parsed.modeIds)) return null
      return { modeIds: parsed.modeIds.filter((id) => typeof id === 'string'), savedAt: parsed.savedAt ?? '' }
    } catch {
      return null
    }
  },

  async save(slug: string, modeIds: string[]) {
    try {
      const value: ViewerPreference = { modeIds: [...new Set(modeIds)], savedAt: new Date().toISOString() }
      await AsyncStorage.setItem(this.key(slug), JSON.stringify(value))
    } catch {
      // Storage unavailable: the viewer simply isn't remembered.
    }
  },

  async clear(slug: string) {
    try {
      await AsyncStorage.removeItem(this.key(slug))
    } catch {
      /* ignore */
    }
  },
}

export interface ResolvedModes {
  /** Mode ids to display, in owner order. */
  modeIds: string[]
  source: 'saved' | 'default' | 'none'
}

/**
 * Decides which modes a viewer sees.
 * 1. Previously selected modes that are still published (on this phone).
 * 2. Otherwise the owner's current default mode (or first published mode).
 */
export function resolveViewerModes(availableModeIds: string[], defaultModeId: string | null, saved: ViewerPreference | null): ResolvedModes {
  if (availableModeIds.length === 0) return { modeIds: [], source: 'none' }

  if (saved) {
    const stillAvailable = availableModeIds.filter((id) => saved.modeIds.includes(id))
    if (stillAvailable.length > 0) return { modeIds: stillAvailable, source: 'saved' }
  }

  const fallback = defaultModeId && availableModeIds.includes(defaultModeId) ? defaultModeId : availableModeIds[0]!
  return { modeIds: [fallback], source: 'default' }
}
