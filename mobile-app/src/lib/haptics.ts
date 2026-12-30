import { Platform } from 'react-native'
import * as Haptics from 'expo-haptics'

const run = (fn: () => Promise<void>) => {
  if (Platform.OS !== 'web') fn().catch(() => {})
}

/** Light touch feedback; silently does nothing where the phone has none. */
export const haptics = {
  tap: () => run(() => Haptics.selectionAsync()),
  press: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  success: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  error: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
}
