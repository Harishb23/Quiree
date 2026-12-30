import type { ReactNode } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'
import { StillContext } from '@/components/ui/Press'

/** Shrinks a phone-sized page to `width`, cropped to `height`. For pictures of a design: nothing in it can be tapped. */
export function Scaled({ width, height, base = 390, color = '#ffffff', children, style }: { width: number; height: number; base?: number; /** Shows below a page that is shorter than the picture. */ color?: string; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  // Half a point larger on every side: sizes rarely land on whole pixels, and a sliver of what's behind would show.
  const scale = (width + 1) / base
  return (
    <View style={[{ width, height, overflow: 'hidden' }, style]} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden>
      <View style={{ position: 'absolute', left: -0.5, top: -0.5, width: base, height: (height + 1) / scale, overflow: 'hidden', backgroundColor: color, transform: [{ scale }], transformOrigin: 'top left' }}>
        <StillContext.Provider value>{children}</StillContext.Provider>
      </View>
    </View>
  )
}
