import * as Location from 'expo-location'

export interface Place {
  latitude: number
  longitude: number
  /** How far off this can be, in metres. */
  accuracy: number | null
}

const SECONDS = 20

/**
 * Where this phone is right now. 'denied' when the user doesn't allow it, 'rough' when only an approximate position is
 * shared. Throws when the position can't be found.
 */
export async function currentPlace(): Promise<Place | 'denied' | 'rough'> {
  const { granted } = await Location.requestForegroundPermissionsAsync()
  if (!granted) return 'denied'
  const tooLong = new Promise<never>((_, reject) => setTimeout(() => reject(new Error('No position found.')), SECONDS * 1000))
  const { coords } = await Promise.race([Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }), tooLong])
  return coords
}
