import { ScrollView, StyleSheet, View } from 'react-native'
import { router } from 'expo-router'
import { Badge } from '@/components/ui/Feedback'
import { Crown, EyeOff, Plus, Star } from '@/components/ui/icons'
import { Press } from '@/components/ui/Press'
import { Text } from '@/components/ui/Text'
import { modeTypes } from '@/lib/modeTypes'
import { colors, GUTTER, shadow } from '@/theme'
import type { ModeSummary } from '@/types/api'
import { CardPicture } from './CardPicture'

const WIDTH = 128
const HEIGHT = 190

/** Someone's cards side by side, as others see them. The one the QR code opens with comes first. */
export function CardRow({ cards, stamp, full }: { cards: ModeSummary[]; stamp?: string; /** The plan has no room for another one. */ full: boolean }) {
  const sorted = [...cards].sort((a, b) => Number(b.isDefault) - Number(a.isDefault))
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.row} contentContainerStyle={styles.content}>
      {sorted.map((c, i) => (
        <Press key={c.id} onPress={() => router.push(`/personal/mode/${c.id}` as never)} accessibilityLabel={`Edit ${c.modeName}${c.isPublished ? '' : ', hidden'}`} scaleTo={0.96} style={{ width: WIDTH, gap: 8 }}>
          <View style={[styles.frame, c.isDefault && cards.length > 1 && { borderColor: colors.gold }]}>
            <View style={!c.isPublished && { opacity: 0.4 }}>
              <CardPicture card={c} stamp={stamp} width={WIDTH - 4} height={HEIGHT - 4} delay={i * 90} />
            </View>
            {c.isDefault && cards.length > 1 && (
              <Badge tone="gold" icon={Star} style={styles.mark}>
                Shown first
              </Badge>
            )}
            {!c.isPublished && (
              <Badge tone="gray" icon={EyeOff} style={styles.mark}>
                Hidden
              </Badge>
            )}
          </View>
          <View>
            <Text variant="label" weight="semibold" numberOfLines={1}>
              {c.modeName}
            </Text>
            <Text variant="caption" numberOfLines={1}>
              {c.designation || modeTypes[c.modeType].label}
            </Text>
          </View>
        </Press>
      ))}
      <Press onPress={() => router.push(full ? '/personal/subscription?plan=pro' : '/personal/mode/new')} accessibilityLabel={full ? 'Get room for more cards' : 'Make a new card'} scaleTo={0.96} style={{ width: WIDTH }}>
        <View style={[styles.frame, styles.empty]}>
          <View style={[styles.plus, full && { backgroundColor: colors.goldSoft }]}>{full ? <Crown size={22} color={colors.goldDark} /> : <Plus size={24} color={colors.purple} />}</View>
          <Text variant="label" weight="semibold" color={full ? colors.goldDark : colors.purple} align="center">
            {full ? 'More cards' : 'New card'}
          </Text>
        </View>
      </Press>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  row: { marginHorizontal: -GUTTER, flexGrow: 0 },
  content: { paddingHorizontal: GUTTER, paddingVertical: 4, gap: 12 },
  frame: { width: WIDTH, height: HEIGHT, borderRadius: 18, borderWidth: 2, borderColor: colors.white, backgroundColor: colors.white, overflow: 'hidden', ...shadow.md },
  empty: { alignItems: 'center', justifyContent: 'center', gap: 10, borderColor: colors.borderStrong, borderStyle: 'dashed', backgroundColor: colors.mist, boxShadow: undefined, elevation: 0 },
  plus: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.lavender },
  mark: { position: 'absolute', left: 6, bottom: 6 },
})
