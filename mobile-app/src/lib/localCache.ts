import AsyncStorage from '@react-native-async-storage/async-storage'
import { inTurn } from './inTurn'

const PREFIX = 'quiree.cache.'
const queue = inTurn()
const memory = new Map<string, unknown>()

/**
 * The last answers behind the main pages, kept on this phone: those pages open filled in and can be read without
 * internet. All of it belongs to one account and is deleted when that account leaves this phone.
 */
export const localCache = {
  /** Reads everything once, while the splash screen is up. From then on `get` doesn't have to wait. */
  restore: () =>
    queue(async () => {
      const keys = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith(PREFIX))
      for (const [key, text] of await AsyncStorage.multiGet(keys)) if (text) memory.set(key.slice(PREFIX.length), JSON.parse(text))
    }),

  get: <T>(key: string) => memory.get(key) as T | undefined,

  set(key: string, value: unknown) {
    memory.set(key, value)
    void queue(() => AsyncStorage.setItem(PREFIX + key, JSON.stringify(value)))
  },

  clear() {
    memory.clear()
    void queue(async () => {
      const keys = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith(PREFIX))
      if (keys.length) await AsyncStorage.multiRemove(keys)
    })
  },
}
