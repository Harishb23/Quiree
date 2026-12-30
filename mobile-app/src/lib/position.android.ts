import { Location, LocationAccuracy, LocationProfile } from 'expo-location/next'
import type { Place } from './position'

const SECONDS = 20
/** Metres. Good enough for a shop's pin, so there is no need to wait for a better position. */
const GOOD = 30

/** Same as position.ts, with Expo's newer functions because those also work on phones without Google services. */
export async function currentPlace(): Promise<Place | 'denied' | 'rough'> {
  const { granted, accuracy } = await Location.requestForegroundPermissions()
  if (!granted) return 'denied'
  if (accuracy === LocationAccuracy.REDUCED) return 'rough'
  // Asks the user when location is switched off for the whole phone.
  if (!(await Location.enableLocationServices())) throw new Error('Location is switched off.')
  const place = await bestPlace()
  if (!place) throw new Error('No position found.')
  return place
}

/**
 * Follows the position for a moment, because the first one is often rough. Asking for a single position would be
 * shorter, but without Google services that never starts the GPS.
 */
function bestPlace() {
  return new Promise<Place | null>((resolve) => {
    let best: Place | null = null
    let over = false
    const finish = () => {
      if (over) return
      over = true
      clearTimeout(timer)
      watcher.dispose()
      resolve(best)
    }
    const watcher = Location.watchPosition({
      profile: LocationProfile.FITNESS,
      onPosition: ({ coordinates, horizontalAccuracy: accuracy }) => {
        if (!best || (accuracy ?? Infinity) < (best.accuracy ?? Infinity)) best = { ...coordinates, accuracy }
        if ((accuracy ?? Infinity) <= GOOD) finish()
      },
      onError: finish,
    })
    const timer = setTimeout(finish, SECONDS * 1000)
  })
}
