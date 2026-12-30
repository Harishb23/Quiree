import { createContext, useContext, type ReactNode } from 'react'
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native'
import { Img } from '@/components/ui/Avatar'
import { MapPin, Navigation, Package, Sparkles, type LucideIcon } from '@/components/ui/icons'
import { Press } from '@/components/ui/Press'
import { Text } from '@/components/ui/Text'
import { discountPercent } from '@/lib/business'
import { formatMoney } from '@/lib/format'
import { EmbedFrame } from '@/profile/EmbedFrame'
import { colors, fonts, radius, shadow } from '@/theme'
import type { PublicProduct } from '@/types/business'
import type { Storefront } from './useStorefront'

// ---------- Jump-to targets ----------

type Register = (id: string, node: unknown) => void
export const AnchorContext = createContext<Register | null>(null)

/** Marks a section that QR codes and buttons can jump to. */
export function Anchor({ id, children, style }: { id: string; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const register = useContext(AnchorContext)
  return (
    <View ref={(node) => register?.(id, node)} collapsable={false} style={style}>
      {children}
    </View>
  )
}

// ---------- Buttons in the business's own colour ----------

export function BrandButton({ v, children, icon: Icon, onPress, loading, disabled, bg, fg, style }: {
  v: Storefront
  children: string
  icon?: LucideIcon
  onPress?: () => void
  loading?: boolean
  disabled?: boolean
  bg?: string
  fg?: string
  style?: StyleProp<ViewStyle>
}) {
  const off = disabled || loading
  const ink = fg ?? v.shades.on
  return (
    <Press onPress={onPress} disabled={off} accessibilityLabel={children} accessibilityState={{ disabled: !!off, busy: !!loading }} style={[styles.button, { backgroundColor: bg ?? v.shades.brand }, off && { opacity: 0.55 }, style]}>
      {Icon && <Icon size={18} color={ink} />}
      <Text numberOfLines={1} style={{ fontFamily: fonts.bold, fontSize: 15, lineHeight: 20 }} color={ink}>
        {loading ? 'Please wait…' : children}
      </Text>
    </Press>
  )
}

// ---------- Products ----------

export function Price({ price, discount, currency, size = 15, color = colors.text }: { price: number | null; discount: number | null; currency: string; size?: number; color?: string }) {
  if (price == null)
    return (
      <Text variant="small" style={{ fontStyle: 'italic' }}>
        Price on request
      </Text>
    )
  const off = discountPercent(price, discount)
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 7, rowGap: 2 }}>
      <Text style={{ fontFamily: fonts.heavy, fontSize: size, lineHeight: size * 1.35 }} color={color}>
        {formatMoney(off ? discount! : price, currency)}
      </Text>
      {off ? (
        <>
          <Text variant="caption" style={{ textDecorationLine: 'line-through', fontSize: size * 0.82 }}>
            {formatMoney(price, currency)}
          </Text>
          <Text variant="caption" weight="bold" color={colors.success} size={Math.max(11, size * 0.76)}>
            {off}% off
          </Text>
        </>
      ) : null}
    </View>
  )
}

export function ProductCard({ product: p, v, list = false }: { product: PublicProduct; v: Storefront; list?: boolean }) {
  const image = p.images[0]
  const picture = (style: ViewStyle) => (
    <View style={[{ backgroundColor: v.shades.softer, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }, style]}>
      {image ? <Img src={image} style={StyleSheet.absoluteFill} /> : <Package size={34} color={v.shades.ink} strokeWidth={1.5} />}
      {p.isFeatured && !list && (
        <View style={[styles.tag, { left: 8, top: 8 }]}>
          <Sparkles size={11} color="#7a5410" />
          <Text variant="caption" weight="semibold" size={10.5} color="#7a5410">
            Featured
          </Text>
        </View>
      )}
      {p.stock === 'OutOfStock' && (
        <View style={styles.soldOut}>
          <Text variant="caption" weight="bold" color={colors.white}>
            Out of stock
          </Text>
        </View>
      )}
    </View>
  )
  return (
    <Press onPress={() => v.openProduct(p)} accessibilityLabel={p.name} scaleTo={0.98} style={[styles.product, list && { flexDirection: 'row', alignItems: 'center' }]}>
      {picture(list ? { width: 96, height: 96 } : { width: '100%', aspectRatio: 1 })}
      <View style={{ padding: 11, gap: 3, flex: list ? 1 : undefined }}>
        {p.categoryName && (
          <Text variant="caption" weight="semibold" size={11} color={v.shades.ink} numberOfLines={1}>
            {p.categoryName}
          </Text>
        )}
        <Text variant="h3" size={14.5} numberOfLines={2}>
          {p.name}
        </Text>
        <Price price={p.priceInPaise} discount={p.discountPriceInPaise} currency={p.currency} />
      </View>
    </Press>
  )
}

// ---------- Map ----------

/** Still map of the location; tapping it opens directions in the phone's map app. */
export function MapPreview({ v, height = 190, style }: { v: Storefront; height?: number; style?: StyleProp<ViewStyle> }) {
  if (!v.map || v.still) return null
  return (
    <Press onPress={() => v.go(v.directions ?? v.map!.replace('&output=embed', ''), 'DirectionsClick')} accessibilityLabel={`Map: ${v.b.name}. Opens directions.`} scaleTo={0.99} style={[{ height, borderRadius: radius.md, overflow: 'hidden', backgroundColor: '#e8ecf1' }, style]}>
      <View style={{ flex: 1 }} pointerEvents="none">
        <EmbedFrame uri={v.map} title={`${v.b.name} on the map`} />
      </View>
      <View style={styles.mapHint} pointerEvents="none">
        <Navigation size={13} color={colors.text} />
        <Text variant="caption" weight="semibold" color={colors.text}>
          Directions
        </Text>
      </View>
    </Press>
  )
}

export const Pin = MapPin

const styles = StyleSheet.create({
  button: { minHeight: 48, borderRadius: 13, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  product: { backgroundColor: colors.white, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, overflow: 'hidden', ...shadow.sm },
  tag: { position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99, backgroundColor: colors.goldSoft },
  soldOut: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingVertical: 5, alignItems: 'center', backgroundColor: 'rgba(38, 20, 58, 0.72)' },
  mapHint: { position: 'absolute', right: 10, bottom: 10, flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 99, backgroundColor: 'rgba(255,255,255,0.94)' },
})
