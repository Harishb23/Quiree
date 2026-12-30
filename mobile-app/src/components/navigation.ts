import { Platform } from 'react-native'
import { colors } from '@/theme'

/** Shared look of every stack: our own headers and the platform's usual transition. */
export const stackOptions = {
  headerShown: false,
  animation: Platform.OS === 'android' ? 'slide_from_right' : 'default',
  contentStyle: { backgroundColor: colors.mist },
} as const
