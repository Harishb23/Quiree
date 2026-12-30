import Constants from 'expo-constants'
import { Platform } from 'react-native'
import { config } from '@/config'

function describe(): string | undefined {
  // Browsers send their own and don't let pages change it.
  if (Platform.OS === 'web') return undefined
  const device =
    Platform.OS === 'android' ? `Android ${Platform.constants.Release}; ${Platform.constants.Model}` : Platform.OS === 'ios' ? `${Platform.constants.systemName} ${Platform.constants.osVersion}` : Platform.OS
  return `${config.appName}/${Constants.expoConfig?.version ?? '1'} (${device})`.replace(/[^\x20-\x7e]/g, '')
}

/**
 * How the app introduces itself to the server, e.g. "Quiree/1.0.0 (Android 16; Pixel 9)". Android's default name
 * ("okhttp") is one the server takes for a script: profile visits, shop visits and QR scans made with the app would
 * be answered normally but never counted.
 */
export const userAgent = describe()
