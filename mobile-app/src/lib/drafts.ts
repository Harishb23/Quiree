import AsyncStorage from '@react-native-async-storage/async-storage'
import { inTurn } from './inTurn'

const PREFIX = 'quiree.draft.'
const queue = inTurn()

interface Stored {
  /** What the form looked like when it was opened. A draft only fits that version. */
  base: string
  value: unknown
}

/** Text that isn't saved yet, kept on this phone. `name` says which form it belongs to. */
export const drafts = {
  save: (name: string, base: string, value: unknown) => queue(() => AsyncStorage.setItem(PREFIX + name, JSON.stringify({ base, value } satisfies Stored))),

  forget: (name: string) => queue(() => AsyncStorage.removeItem(PREFIX + name)),

  /** The text kept for this version of the form, or null. A draft of an older version is dropped. */
  load: <T>(name: string, base: string) =>
    queue(async () => {
      const stored = JSON.parse((await AsyncStorage.getItem(PREFIX + name)) ?? 'null') as Stored | null
      if (!stored) return null
      if (stored.base === base) return stored.value as T
      await AsyncStorage.removeItem(PREFIX + name)
      return null
    }),

  /** For someone else signing in: they must not see any of it. */
  forgetAll: () =>
    queue(async () => {
      const keys = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith(PREFIX))
      if (keys.length) await AsyncStorage.multiRemove(keys)
    }),
}
