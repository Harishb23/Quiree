import { StyleSheet } from 'react-native'
import { ChevronRight, Crown, Palette } from '@/components/ui/icons'
import { Press } from '@/components/ui/Press'
import { Text } from '@/components/ui/Text'
import { colors, radius, shadow } from '@/theme'

/** Name of the design in the live preview. A tap opens the list of all designs, where there is one. */
export function StageTag({ name, premium = false, onPress }: { name: string; premium?: boolean; onPress?: () => void }) {
  return (
    <Press onPress={onPress} disabled={!onPress} accessibilityLabel={`Design: ${name}${premium ? ', premium' : ''}${onPress ? '. See all designs' : ''}`} hitSlop={6} style={styles.tag}>
      {premium ? <Crown size={14} color={colors.goldDark} /> : <Palette size={14} color={colors.purple} />}
      <Text variant="caption" weight="semibold" color={colors.royal} numberOfLines={1} maxFontSizeMultiplier={1.2} style={{ flexShrink: 1 }}>
        {name}
      </Text>
      {onPress && <ChevronRight size={14} color={colors.mutedPurple} />}
    </Press>
  )
}

const styles = StyleSheet.create({
  tag: { flexDirection: 'row', alignItems: 'center', gap: 6, maxWidth: 230, minHeight: 32, paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: colors.white, ...shadow.md },
})
