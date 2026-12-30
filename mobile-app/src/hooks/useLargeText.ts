import { Platform, useWindowDimensions } from 'react-native'

/**
 * True when Android shows text larger than normal. It then enlarges line heights less than the letters, which cuts off
 * the tails of tightly set headings ("Q", "y"), so those use the font's own spacing.
 */
export function useLargeText() {
  const { fontScale } = useWindowDimensions()
  return Platform.OS === 'android' && fontScale > 1
}
