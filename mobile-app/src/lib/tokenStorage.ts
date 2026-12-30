import { Platform } from 'react-native'
import * as SecureStore from 'expo-secure-store'

const KEY = 'quiree.token'
const web = Platform.OS === 'web'

// Kept in memory so every request can read it without waiting; the phone's keychain / keystore is the copy
// that survives restarts.
let token: string | null = null

export const tokenStorage = {
  get: () => token,

  /** Reads the saved session once, when the app starts. */
  async restore(): Promise<string | null> {
    try {
      token = web ? localStorage.getItem(KEY) : await SecureStore.getItemAsync(KEY)
    } catch {
      token = null
    }
    return token
  },

  set(value: string) {
    token = value
    if (web) {
      try {
        localStorage.setItem(KEY, value)
      } catch {
        /* storage blocked: signed in until the app closes */
      }
    } else void SecureStore.setItemAsync(KEY, value).catch(() => {})
  },

  clear() {
    token = null
    if (web) {
      try {
        localStorage.removeItem(KEY)
      } catch {
        /* ignore */
      }
    } else void SecureStore.deleteItemAsync(KEY).catch(() => {})
  },
}
