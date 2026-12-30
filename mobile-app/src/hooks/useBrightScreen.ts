import { useEffect } from 'react'
import { AppState, Platform } from 'react-native'
import * as Brightness from 'expo-brightness'

/** Full brightness while a page is open, so that a code on it scans in sunlight, too. Afterwards all is as before. */
export function useBrightScreen() {
  useEffect(() => {
    if (Platform.OS === 'web') return
    let before: number | null = null
    let open = true
    const up = async () => {
      try {
        const now = await Brightness.getBrightnessAsync()
        if (!open) return
        before ??= now
        await Brightness.setBrightnessAsync(1)
      } catch {
        /* the phone doesn't allow it: the code still scans in most places */
      }
    }
    const down = () => {
      if (before == null) return
      // Android goes back to the phone's own setting; an iPhone has to be told the old value.
      const back = Platform.OS === 'android' ? Brightness.restoreSystemBrightnessAsync() : Brightness.setBrightnessAsync(before)
      before = null
      back.catch(() => {})
    }
    void up()
    const sub = AppState.addEventListener('change', (state) => (state === 'active' ? void up() : down()))
    return () => {
      open = false
      sub.remove()
      down()
    }
  }, [])
}
