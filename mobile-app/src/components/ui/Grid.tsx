import { Children, useState, type ReactNode } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'

/** Equal columns that adapt to the space: at least two, more on tablets. `fill` widens a last item that would sit alone. */
export function Grid({ children, min = 150, max = 4, gap = 12, fill = false, style }: { children: ReactNode; min?: number; max?: number; gap?: number; fill?: boolean; style?: StyleProp<ViewStyle> }) {
  const [width, setWidth] = useState(0)
  const columns = width ? Math.max(2, Math.min(max, Math.floor((width + gap) / (min + gap)))) : 2
  const cell = width ? Math.floor((width - gap * (columns - 1)) / columns) : undefined
  const cells = Children.toArray(children)
  return (
    <View onLayout={(e) => setWidth(Math.floor(e.nativeEvent.layout.width))} style={[{ flexDirection: 'row', flexWrap: 'wrap', gap }, style]}>
      {cells.map((child, i) => (
        <View key={i} style={{ width: fill && i === cells.length - 1 && cells.length % columns === 1 ? '100%' : (cell ?? '47%') }}>
          {child}
        </View>
      ))}
    </View>
  )
}
