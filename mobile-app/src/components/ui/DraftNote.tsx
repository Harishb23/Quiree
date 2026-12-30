import { StyleSheet, View } from 'react-native'
import { FadeInDown } from 'react-native-reanimated'
import { colors, radius } from '@/theme'
import { Button } from './Button'
import { RotateCcw } from './icons'
import { MotionView } from './MotionView'
import { Text } from './Text'

/** Says that text which was never saved is back, with a way to drop it. */
export function DraftNote({ onDrop, text = 'Your draft is back.', label = 'Start again' }: { onDrop: () => void; text?: string; label?: string }) {
  return (
    <MotionView entering={FadeInDown.duration(260)}>
      <View style={styles.note} accessibilityLiveRegion="polite">
        <RotateCcw size={16} color={colors.purple} />
        <Text variant="small" color={colors.royal} style={{ flex: 1 }}>
          {text}
        </Text>
        <Button size="sm" variant="ghost" onPress={onDrop}>
          {label}
        </Button>
      </View>
    </MotionView>
  )
}

const styles = StyleSheet.create({
  note: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 46, paddingLeft: 14, paddingRight: 4, borderRadius: radius.md, borderWidth: 1, borderColor: colors.borderStrong, backgroundColor: colors.white },
})
