import { View } from 'react-native'
import { router } from 'expo-router'
import { Img } from '@/components/ui/Avatar'
import { IconTile } from '@/components/ui/Card'
import { Package } from '@/components/ui/icons'
import { Press } from '@/components/ui/Press'
import { Text } from '@/components/ui/Text'
import { useBusiness } from '@/context/BusinessContext'
import { plural } from '@/lib/format'
import { colors } from '@/theme'
import type { TopProduct } from '@/types/business'

export function TopProducts({ items }: { items: TopProduct[] }) {
  const { base } = useBusiness()
  if (!items.length) return <Text variant="small">No product views yet in this period.</Text>
  return (
    <View style={{ gap: 12 }}>
      {items.map((p, i) => (
        <Press key={p.productId} onPress={() => router.push(`${base}/product/${p.productId}` as never)} accessibilityLabel={`${p.name}, ${plural(p.views, 'view')}`} scaleTo={0.985} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Text variant="label" color={i === 0 ? colors.goldDeep : colors.textFaint} style={{ width: 16 }} align="center">
            {i + 1}
          </Text>
          {p.imageUrl ? <Img src={p.imageUrl} style={{ width: 44, height: 44, borderRadius: 12 }} /> : <IconTile icon={Package} size={44} />}
          <Text variant="label" size={15} numberOfLines={1} style={{ flex: 1 }}>
            {p.name}
          </Text>
          <Text variant="small">{plural(p.views, 'view')}</Text>
        </Press>
      ))}
    </View>
  )
}
