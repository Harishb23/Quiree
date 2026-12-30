import { useMemo, useState } from 'react'
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native'
import { FadeInDown } from 'react-native-reanimated'
import { publicBusinessApi } from '@/api/businessApi'
import { Img } from '@/components/ui/Avatar'
import { BrandIcon } from '@/components/ui/BrandIcon'
import { SkeletonList } from '@/components/ui/Feedback'
import { Grid } from '@/components/ui/Grid'
import { Clock, MapPin, MessageCircle, Percent, Phone, Utensils } from '@/components/ui/icons'
import { MotionView } from '@/components/ui/MotionView'
import { Press } from '@/components/ui/Press'
import { Sheet } from '@/components/ui/Sheet'
import { useAsync } from '@/hooks/useAsync'
import { DAYS } from '@/lib/business'
import { formatDayMonth, formatMoney } from '@/lib/format'
import { safeUrl } from '@/lib/url'
import { useDesignFonts } from '@/profile/fonts'
import { T } from '@/profile/kit'
import type { PublicOffer, PublicProduct } from '@/types/business'
import { Anchor, BrandButton, MapPreview } from '../parts'
import type { DesignProps } from '../types'

const NIGHT = '#0f0c09'
const CREAM = '#f7f1e6'
const SAND = '#c8ab78'
const INK = '#241d15'
const MUTED = '#776a58'

/**
 * Restaurant Pro — full-screen food cover with the brand at its centre, menu categories, offer banners that open
 * as a poster, priced dishes with WhatsApp ordering, gallery, hours and map.
 */
export default function RestaurantPro({ v, jump }: DesignProps) {
  const { b, still } = v
  const { height } = useWindowDimensions()
  const face = useDesignFonts(['jakarta', 'playfair'])
  const body = (w: 400 | 600 | 700 | 800 = 400) => face('jakarta', w)
  const serif = face('playfair', 700)
  const [category, setCategory] = useState('featured')
  const [offer, setOffer] = useState<PublicOffer | null>(null)
  const [offerOpen, setOfferOpen] = useState(false)
  const instagram = b.socialLinks.find((l) => /instagram/i.test(l.platform))
  const instagramUrl = instagram ? safeUrl(instagram.url) : undefined

  // Recommended dishes first; each category loads its full list when it is opened.
  const own = category === 'featured' || v.preview || still
  const menu = useAsync<PublicProduct[]>(
    async () => (own ? [] : (await publicBusinessApi.products(b.slug, { categoryId: category, pageSize: 48, available: true })).items),
    [category, b.slug, own],
  )
  const items = own ? b.featuredProducts : (menu.data ?? [])
  const loading = !own && menu.loading
  const hours = useMemo(() => DAYS.map((day) => ({ day, h: b.workingHours.find((w) => w.day === day) })), [b.workingHours])

  const icon = (label: string, child: React.ReactNode, run: () => void) => (
    <Press key={label} onPress={run} accessibilityLabel={label} style={styles.heroIcon}>
      {child}
    </Press>
  )

  return (
    <View style={{ backgroundColor: CREAM, paddingBottom: 26 }}>
      <View style={{ height: still ? 460 : Math.max(520, height - 80), alignItems: 'center', justifyContent: 'center', overflow: 'hidden', backgroundColor: NIGHT, backgroundImage: `radial-gradient(circle at 50% 30%, #5c4630 0%, ${NIGHT} 75%)` }}>
        {v.cover && <Img src={v.cover} style={StyleSheet.absoluteFill} />}
        <View style={[StyleSheet.absoluteFill, { backgroundImage: 'linear-gradient(180deg, rgba(10,8,6,0.35) 0%, rgba(10,8,6,0.55) 55%, rgba(10,8,6,0.85) 100%)' }]} />
        <MotionView entering={still ? undefined : FadeInDown.duration(900)} style={{ alignItems: 'center', padding: 24 }}>
          {v.logo ? <Img src={v.logo} label={`${b.name} logo`} contentFit="contain" style={{ width: 120, height: 120, backgroundColor: 'transparent', marginBottom: 8 }} /> : <Utensils size={54} color={SAND} strokeWidth={1.4} />}
          <T heading f={serif} s={46} c="#ffffff" lh={1.1} a="center" style={{ marginVertical: 8 }}>
            {b.name}
          </T>
          <T f={body(600)} s={12} c="rgba(255,255,255,0.86)" ls={3.6} up a="center">
            {b.subcategoryName ?? b.categoryName}
          </T>
          {v.open && (
            <View style={[styles.open, v.open.isOpen && { backgroundColor: 'rgba(52,199,89,0.22)' }]}>
              <T f={body(600)} s={13} c={v.open.isOpen ? '#b9f5c9' : '#ffffff'}>
                {v.open.label}
              </T>
            </View>
          )}
          <Press onPress={() => jump('products')} accessibilityLabel="View menu" style={styles.menuButton}>
            <T f={body(700)} s={16} c={NIGHT}>
              View Menu
            </T>
          </Press>
          <View style={{ flexDirection: 'row', gap: 12, marginTop: 22 }}>
            {v.call && icon('Call', <Phone size={20} color="#fff" />, () => v.go(v.call, 'CallClick'))}
            {v.whatsapp() && icon('WhatsApp', <MessageCircle size={20} color="#fff" />, () => v.go(v.whatsapp(), 'WhatsAppClick'))}
            {instagramUrl && icon('Instagram', <BrandIcon platform="Instagram" size={20} color="#fff" />, () => v.go(instagramUrl))}
            {v.directions && icon('Directions', <MapPin size={20} color="#fff" />, () => v.go(v.directions, 'DirectionsClick'))}
          </View>
        </MotionView>
      </View>

      {b.offers.length > 0 && (
        <Anchor id="offers" style={{ marginTop: -46 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} decelerationRate="fast" contentContainerStyle={{ gap: 12, paddingHorizontal: 16, paddingBottom: 8 }}>
            {b.offers.map((o) => (
              <Press
                key={o.id}
                onPress={() => {
                  setOffer(o)
                  setOfferOpen(true)
                }}
                accessibilityLabel={`Offer: ${o.title}`}
                style={styles.offer}
              >
                {o.bannerUrl && <Img src={o.bannerUrl} style={StyleSheet.absoluteFill} />}
                {o.bannerUrl && <View style={[StyleSheet.absoluteFill, { backgroundImage: 'linear-gradient(90deg, rgba(10,8,6,0.85), rgba(10,8,6,0.35))' }]} />}
                <OfferTag text={o.discountPercent ? `${o.discountPercent}% off` : 'Special'} font={body(800)} />
                <T f={serif} s={22} c="#ffffff" lh={1.2}>
                  {o.title}
                </T>
                {o.endDate && (
                  <T f={body()} s={12.5} c="rgba(255,255,255,0.8)">
                    Until {formatDayMonth(o.endDate)}
                  </T>
                )}
              </Press>
            ))}
          </ScrollView>
        </Anchor>
      )}

      <Anchor id="products" style={{ paddingTop: 34 }}>
        <T heading f={serif} s={30} c={INK} a="center">
          Our Menu
        </T>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityRole="tablist" style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 16, paddingVertical: 14 }}>
          {[{ id: 'featured', name: 'Recommended' }, ...b.productCategories].map((c) => {
            const on = c.id === category
            return (
              <Press key={c.id} onPress={() => setCategory(c.id)} accessibilityRole="tab" accessibilityState={{ selected: on }} style={[styles.tab, on && { backgroundColor: INK, borderColor: INK }]}>
                <T f={body(700)} s={12.5} c={on ? CREAM : INK} ls={0.8} up>
                  {c.name}
                </T>
              </Press>
            )
          })}
        </ScrollView>
        <View style={{ paddingHorizontal: 16, gap: 12 }}>
          {loading ? (
            <SkeletonList rows={3} height={128} />
          ) : menu.error && !own ? (
            <T f={body()} s={14} c={MUTED} a="center" style={{ paddingVertical: 24 }}>
              The menu couldn’t load. {menu.error}
            </T>
          ) : items.length === 0 ? (
            <T f={body()} s={14} c={MUTED} a="center" style={{ paddingVertical: 24 }}>
              Dishes for this category will appear here soon.
            </T>
          ) : (
            items.map((p) => <Dish key={p.id} p={p} v={v} body={body} />)
          )}
        </View>
      </Anchor>

      {b.gallery.length > 0 && (
        <Anchor id="gallery" style={{ marginTop: 40, paddingHorizontal: 16 }}>
          <T heading f={serif} s={30} c={INK} a="center" style={{ marginBottom: 14 }}>
            From our kitchen
          </T>
          <Grid min={100} max={4} gap={6}>
            {b.gallery.slice(0, 9).map((g, i) => (
              <Press key={g.url} onPress={() => v.setPhoto(i)} accessibilityLabel={g.caption ?? `Open photo ${i + 1}`}>
                <Img src={g.url} style={{ width: '100%', aspectRatio: 1, borderRadius: 10 }} />
              </Press>
            ))}
          </Grid>
        </Anchor>
      )}

      <View style={{ marginTop: 40, paddingHorizontal: 16, gap: 12 }}>
        <View style={styles.card}>
          <View style={styles.cardTitle}>
            <Clock size={18} color={INK} />
            <T heading f={body(700)} s={17} c={INK}>
              Opening hours
            </T>
          </View>
          {hours.map(({ day, h }) => (
            <View key={day} style={styles.hours}>
              <T f={body()} s={14} c={INK}>
                {day.slice(0, 3)}
              </T>
              <T f={body()} s={14} c={INK}>
                {!h || h.isClosed ? 'Closed' : `${h.opens} – ${h.closes}`}
              </T>
            </View>
          ))}
        </View>
        {(!!v.address || v.map) && (
          <View style={styles.card}>
            <View style={styles.cardTitle}>
              <MapPin size={18} color={INK} />
              <T heading f={body(700)} s={17} c={INK}>
                Find us
              </T>
            </View>
            {!!v.address && (
              <T f={body()} s={14.5} c={MUTED} lh={1.5} style={{ marginBottom: 12 }}>
                {v.address}
              </T>
            )}
            <MapPreview v={v} />
          </View>
        )}
      </View>

      <View style={{ marginTop: 40, paddingHorizontal: 22, alignItems: 'center', gap: 8 }}>
        <T heading f={serif} s={30} c={INK} a="center">
          Reserve a table
        </T>
        <T f={body()} s={14.5} c={MUTED} a="center" lh={1.5}>
          Tell us the date, time and number of guests — we’ll confirm on call or WhatsApp.
        </T>
        <Press onPress={() => v.enquire('general', '', 'Table reservation')} accessibilityLabel="Reserve a table" style={[styles.menuButton, { marginTop: 10 }]}>
          <T f={body(700)} s={16} c={NIGHT}>
            Reserve now
          </T>
        </Press>
      </View>

      <Sheet
        open={offerOpen}
        onClose={() => setOfferOpen(false)}
        title={offer?.title}
        footer={
          <BrandButton
            v={v}
            bg={SAND}
            fg={NIGHT}
            style={{ flex: 1 }}
            onPress={() => {
              setOfferOpen(false)
              v.enquire('general', '', `Offer: ${offer?.title ?? ''}`)
            }}
          >
            Book this offer
          </BrandButton>
        }
      >
        {offer && (
          <View style={{ gap: 14 }}>
            {offer.bannerUrl && <Img src={offer.bannerUrl} style={{ width: '100%', aspectRatio: 4 / 3, borderRadius: 16 }} />}
            <OfferTag text={offer.discountPercent ? `${offer.discountPercent}% off` : 'Special offer'} font={body(800)} />
            {offer.description && (
              <T f={body()} s={15} c={INK} lh={1.6}>
                {offer.description}
              </T>
            )}
          </View>
        )}
      </Sheet>
    </View>
  )
}

const OfferTag = ({ text, font }: { text: string; font: string }) => (
  <View style={styles.tag}>
    <Percent size={12} color={NIGHT} strokeWidth={2.6} />
    <T f={font} s={12} c={NIGHT}>
      {text}
    </T>
  </View>
)

function Dish({ p, v, body }: { p: PublicProduct; v: DesignProps['v']; body: (w?: 400 | 600 | 700 | 800) => string }) {
  const order = v.whatsapp(`Hi ${v.b.name}! I'd like to order: ${p.name}`)
  return (
    <View style={styles.dish}>
      <Press onPress={() => v.openProduct(p)} accessibilityLabel={p.name} style={{ flexDirection: 'row', gap: 14, padding: 12 }}>
        {p.images[0] ? (
          <Img src={p.images[0]} style={styles.dishImage} />
        ) : (
          <View style={styles.dishImage}>
            <Utensils size={26} color={SAND} />
          </View>
        )}
        <View style={{ flex: 1, gap: 4 }}>
          <T f={body(700)} s={15.5} c={INK} up ls={0.3}>
            {p.name}
          </T>
          {p.description && (
            <T f={body()} s={13} c={MUTED} n={2} lh={1.45}>
              {p.description}
            </T>
          )}
          {p.priceInPaise != null && (
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 7, marginTop: 'auto' }}>
              <T f={body(800)} s={15.5} c="#8a5a1c">
                {formatMoney(p.discountPriceInPaise ?? p.priceInPaise, p.currency)}
              </T>
              {p.discountPriceInPaise != null && (
                <T f={body()} s={13} c="#a89b88" style={{ textDecorationLine: 'line-through' }}>
                  {formatMoney(p.priceInPaise, p.currency)}
                </T>
              )}
            </View>
          )}
        </View>
      </Press>
      {order && (
        <Press onPress={() => v.go(order, 'WhatsAppClick')} accessibilityLabel={`Order ${p.name} on WhatsApp`} style={styles.order}>
          <MessageCircle size={16} color="#0f7a40" />
          <T f={body(700)} s={14} c="#0f7a40">
            Order
          </T>
        </Press>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  heroIcon: { width: 46, height: 46, borderRadius: 13, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.4)', backgroundColor: 'rgba(255,255,255,0.08)' },
  open: { marginTop: 14, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 99, backgroundColor: 'rgba(255,255,255,0.12)' },
  menuButton: { marginTop: 24, backgroundColor: SAND, paddingHorizontal: 38, minHeight: 50, justifyContent: 'center', borderRadius: 99, boxShadow: '0 10px 30px -10px rgba(200, 171, 120, 0.7)' },
  offer: { width: 290, minHeight: 140, borderRadius: 18, padding: 18, justifyContent: 'flex-end', gap: 4, overflow: 'hidden', backgroundImage: 'linear-gradient(120deg, #2b2118, #5a3f22)', boxShadow: '0 16px 30px -18px rgba(0,0,0,0.6)' },
  tag: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: SAND, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  tab: { minHeight: 40, justifyContent: 'center', paddingHorizontal: 16, borderRadius: 99, borderWidth: 1.5, borderColor: '#e2d6c0', backgroundColor: '#fff' },
  dish: { backgroundColor: '#fff', borderRadius: 18, overflow: 'hidden', boxShadow: '0 6px 20px -14px rgba(36,29,21,0.45)' },
  dishImage: { width: 100, height: 100, borderRadius: 14, backgroundColor: '#efe5d3', alignItems: 'center', justifyContent: 'center' },
  order: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 44, borderTopWidth: 1, borderTopColor: '#f0e8da' },
  card: { backgroundColor: '#fff', borderRadius: 18, padding: 18, boxShadow: '0 6px 20px -16px rgba(36,29,21,0.5)' },
  cardTitle: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  hours: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: '#f0e7d8' },
})
