import { useEffect, useRef } from 'react'
import { FlatList, StyleSheet, useWindowDimensions, View } from 'react-native'
import { Check, Crown } from '@/components/ui/icons'
import { Press } from '@/components/ui/Press'
import { Text } from '@/components/ui/Text'
import { DesignThumb } from '@/features/templates/DesignThumb'
import type { PreviewSource } from '@/features/templates/useTemplateWorkspace'
import { templateTier } from '@/lib/entitlements'
import { haptics } from '@/lib/haptics'
import { colors, GUTTER, shadow } from '@/theme'
import type { TemplateInfo } from '@/types/api'

const WIDTH = 74
const HEIGHT = 106
const GAP = 10

/** All designs next to each other as small pictures; a tap chooses one. */
export function DesignStrip({ designs, value, onChange, source }: { designs: TemplateInfo[]; value: string; onChange: (design: TemplateInfo) => void; source: PreviewSource }) {
  const list = useRef<FlatList<TemplateInfo>>(null)
  const { width } = useWindowDimensions()
  const at = designs.findIndex((t) => t.key === value)
  // Keeps the chosen one in the middle, as far as the row reaches.
  const middle = Math.max(0, GUTTER + at * (WIDTH + GAP) + WIDTH / 2 - width / 2)
  useEffect(() => {
    list.current?.scrollToOffset({ offset: middle, animated: true })
  }, [middle])
  return (
    <FlatList
      ref={list}
      horizontal
      data={designs}
      keyExtractor={(t) => t.key}
      showsHorizontalScrollIndicator={false}
      accessibilityRole="radiogroup"
      style={styles.strip}
      contentContainerStyle={styles.content}
      getItemLayout={(_, index) => ({ length: WIDTH + GAP, offset: GUTTER + index * (WIDTH + GAP), index })}
      contentOffset={{ x: middle, y: 0 }}
      initialNumToRender={5}
      maxToRenderPerBatch={2}
      windowSize={3}
      renderItem={({ item, index }) => (
        <Choice
          design={item}
          chosen={index === at}
          source={source}
          delay={40 + (Math.abs(index - at) % 6) * 60}
          onPress={() => {
            haptics.tap()
            onChange(item)
          }}
        />
      )}
    />
  )
}

function Choice({ design, chosen, source, delay, onPress }: { design: TemplateInfo; chosen: boolean; source: PreviewSource; delay: number; onPress: () => void }) {
  const premium = templateTier(design) !== 'Free'
  return (
    <Press onPress={onPress} accessibilityRole="radio" accessibilityState={{ checked: chosen }} accessibilityLabel={`${design.name}${premium ? ', premium' : ''}`} scaleTo={0.95} style={{ width: WIDTH, gap: 5 }}>
      <View style={[styles.frame, chosen && { borderColor: colors.purple }]}>
        <DesignThumb template={design} source={source} business={null} width={WIDTH - 4} height={HEIGHT - 4} delay={delay} />
        {premium && (
          <View style={[styles.mark, { left: 5, backgroundColor: colors.goldSoft }]}>
            <Crown size={12} color={colors.goldDark} />
          </View>
        )}
        {chosen && (
          <View style={[styles.mark, { right: 5, backgroundColor: colors.purple }]}>
            <Check size={12} color={colors.white} strokeWidth={3.2} />
          </View>
        )}
      </View>
      <Text variant="caption" size={11} weight={chosen ? 'semibold' : 'regular'} color={chosen ? colors.purple : colors.textMuted} align="center" numberOfLines={1} maxFontSizeMultiplier={1.15}>
        {design.name}
      </Text>
    </Press>
  )
}

const styles = StyleSheet.create({
  strip: { marginHorizontal: -GUTTER, flexGrow: 0 },
  content: { paddingHorizontal: GUTTER, gap: GAP, paddingBottom: 2 },
  frame: { width: WIDTH, height: HEIGHT, borderRadius: 14, borderWidth: 2, borderColor: colors.border, overflow: 'hidden', backgroundColor: colors.white, ...shadow.sm },
  mark: { position: 'absolute', top: 5, width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
})
