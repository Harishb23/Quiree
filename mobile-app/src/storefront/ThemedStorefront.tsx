import { useState, type ReactNode } from 'react'
import { StyleSheet, View, type ViewStyle } from 'react-native'
import { Img } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { CategoryIcon } from '@/components/ui/CategoryIcon'
import { ChipTabs, Stars } from '@/components/ui/Controls'
import { Grid } from '@/components/ui/Grid'
import {
  BadgeCheck,
  Clock,
  CreditCard,
  ExternalLink,
  Globe,
  Images,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Share2,
  ShoppingBag,
  Star,
  Store,
  Tag,
  Truck,
  Wrench,
  type LucideIcon,
} from '@/components/ui/icons'
import { Press } from '@/components/ui/Press'
import { Text } from '@/components/ui/Text'
import { DAYS, formatDuration, galleryLabel, nowInZone, paymentLabel, whatsAppUrl } from '@/lib/business'
import { formatDate, formatMoney, plural } from '@/lib/format'
import { displayUrl, mailHref, safeUrl, telHref } from '@/lib/url'
import { colors, fonts, radius, shadow } from '@/theme'
import type { GalleryCategory, SectionKey, TrackableEvent } from '@/types/business'
import { Anchor, MapPreview, ProductCard } from './parts'
import { orderedSections, type Storefront } from './useStorefront'

/** The built-in business page in the owner's theme (classic, elegant, bold or minimal) and brand colour. */
export function ThemedStorefront({ v, topInset }: { v: Storefront; topInset: number }) {
  const { b, shades } = v
  const look = LOOKS[b.theme] ?? LOOKS.classic

  const actions: { label: string; icon: LucideIcon; run: () => void }[] = []
  if (v.call) actions.push({ label: 'Call', icon: Phone, run: () => v.go(v.call, 'CallClick') })
  if (b.whatsApp) actions.push({ label: 'WhatsApp', icon: MessageCircle, run: () => v.go(v.whatsapp(), 'WhatsAppClick') })
  if (v.directions) actions.push({ label: 'Directions', icon: Navigation, run: () => v.go(v.directions, 'DirectionsClick') })
  if (v.website) actions.push({ label: 'Website', icon: Globe, run: () => v.go(v.website, 'WebsiteClick') })
  actions.push({ label: 'Share', icon: Share2, run: () => void v.share() })

  const section = (id: string, title: string, icon: LucideIcon, children: ReactNode, action?: ReactNode) => (
    <Anchor id={id} key={id} style={[styles.section, look.section]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 }}>
        {look.icons && (
          <View style={[styles.sectionIcon, look.solidIcons ? { backgroundColor: shades.brand } : { backgroundColor: shades.softer, borderWidth: 1, borderColor: shades.soft }]}>
            <SectionIcon icon={icon} color={look.solidIcons ? shades.on : shades.ink} />
          </View>
        )}
        <Text variant="h2" style={{ flex: 1, fontFamily: look.serif ? fonts.serif : fonts.bold }}>
          {title}
        </Text>
        {action}
      </View>
      {children}
    </Anchor>
  )

  const content: Record<SectionKey, () => ReactNode> = {
    offers: () =>
      b.offers.length > 0 &&
      section(
        'offers',
        'Offers & promotions',
        Tag,
        <View style={{ gap: 12 }}>
          {b.offers.map((o) => (
            <View key={o.id} style={[styles.offer, o.isFeatured && { borderColor: colors.gold }]}>
              {o.bannerUrl && <Img src={o.bannerUrl} style={{ width: '100%', aspectRatio: 16 / 7 }} />}
              <View style={{ padding: 14, gap: 5 }}>
                {(o.discountPercent || o.discountAmountInPaise) && (
                  <View style={styles.offerValue}>
                    <Text variant="caption" weight="heavy" color="#5a3d08" size={12.5}>
                      {o.discountPercent ? `${o.discountPercent}% OFF` : `${formatMoney(o.discountAmountInPaise!)} OFF`}
                    </Text>
                  </View>
                )}
                <Text variant="h3" style={look.serif ? { fontFamily: fonts.serif } : undefined}>
                  {o.title}
                </Text>
                {o.description && <Text variant="small">{o.description}</Text>}
                {o.endDate && (
                  <Text variant="caption" weight="semibold" color={colors.textGold}>
                    Ends {formatDate(o.endDate)}
                  </Text>
                )}
              </View>
            </View>
          ))}
        </View>,
      ),
    products: () =>
      b.totalProducts > 0 &&
      section(
        'products',
        b.featuredProducts.some((p) => p.isFeatured) ? 'Featured products' : 'Products',
        ShoppingBag,
        b.layout === 'list' ? (
          <View style={{ gap: 12 }}>
            {b.featuredProducts.map((p) => (
              <ProductCard key={p.id} product={p} v={v} list />
            ))}
          </View>
        ) : (
          <Grid>
            {b.featuredProducts.map((p) => (
              <ProductCard key={p.id} product={p} v={v} />
            ))}
          </Grid>
        ),
        b.totalProducts > b.featuredProducts.length && (
          <Button size="sm" variant="ghost" disabled={v.preview} onPress={() => v.setBrowsing(true)}>
            {`View all ${b.totalProducts}`}
          </Button>
        ),
      ),
    services: () =>
      b.services.length > 0 &&
      section(
        'services',
        'Services',
        Wrench,
        <View style={{ gap: 12 }}>
          {b.services.map((s) => (
            <View key={s.id} style={styles.service}>
              {s.imageUrl && <Img src={s.imageUrl} style={{ width: 72, height: 72, borderRadius: radius.md }} />}
              <View style={{ flex: 1, gap: 3 }}>
                <Text variant="h3">{s.name}</Text>
                {s.description && <Text variant="small">{s.description}</Text>}
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 12, rowGap: 2 }}>
                  {s.priceInPaise != null && (
                    <Text variant="label" weight="bold">
                      {s.priceNote ? `${s.priceNote} ` : ''}
                      {formatMoney(s.priceInPaise, s.currency)}
                    </Text>
                  )}
                  {!!s.durationMinutes && (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <Clock size={13} color={colors.textMuted} />
                      <Text variant="caption">{formatDuration(s.durationMinutes)}</Text>
                    </View>
                  )}
                </View>
                <Button size="sm" variant="outline" style={{ alignSelf: 'flex-start', marginTop: 6 }} onPress={() => v.enquire('service', s.id, `Enquiry about ${s.name}`)} accessibilityLabel={`Enquire about ${s.name}`}>
                  Enquire
                </Button>
              </View>
            </View>
          ))}
        </View>,
      ),
    gallery: () => b.gallery.length > 0 && section('gallery', 'Gallery', Images, <Gallery v={v} />),
    reviews: () => (b.reviews.length > 0 || !v.preview) && section('reviews', 'Customer reviews', Star, <Reviews v={v} />),
    info: () => section('info', 'Business information', Store, <Info v={v} />),
  }

  return (
    <View style={{ backgroundColor: look.page, paddingBottom: 20 }}>
      <View style={{ height: 150 + topInset, backgroundColor: look.solidIcons ? shades.brand : shades.soft, overflow: 'hidden' }}>
        {v.cover ? (
          <Img src={v.cover} style={StyleSheet.absoluteFill} />
        ) : (
          <View
            style={[
              StyleSheet.absoluteFill,
              {
                backgroundImage: look.solidIcons
                  ? 'radial-gradient(circle at 85% 10%, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 55%)'
                  : `radial-gradient(circle at 90% 80%, rgba(248,239,216,0.95) 0%, rgba(248,239,216,0) 55%), linear-gradient(135deg, ${shades.soft}, ${shades.softer})`,
              },
            ]}
          />
        )}
        {v.cover && <View style={[StyleSheet.absoluteFill, { backgroundImage: 'linear-gradient(180deg, rgba(10,4,20,0.42) 0%, rgba(10,4,20,0) 60%)' }]} />}
      </View>

      <View style={[styles.hero, look.section, look.flat && { borderWidth: 1, borderRadius: radius.lg, paddingHorizontal: 18 }]}>
        <View style={[styles.logo, { backgroundColor: shades.soft }]}>{v.logo ? <Img src={v.logo} label={`${b.name} logo`} style={{ width: '100%', height: '100%' }} /> : <CategoryIcon name={b.categoryIcon} size={36} color={shades.ink} />}</View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 7 }}>
          <Text variant="h1" style={{ fontFamily: look.serif ? fonts.serif : fonts.heavy, flexShrink: 1 }}>
            {b.name}
          </Text>
          {b.isVerified && <BadgeCheck size={23} color={colors.goldDeep} accessibilityLabel="Verified business" />}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <CategoryIcon name={b.categoryIcon} size={15} color={shades.ink} />
          <Text variant="small" weight="medium" style={{ flex: 1 }}>
            {[b.subcategoryName, b.categoryName, b.city].filter(Boolean).join(' · ')}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
          {v.open && <InfoChip text={v.open.label} bg={v.open.isOpen ? colors.successBg : colors.soft} fg={v.open.isOpen ? '#14663f' : colors.textMuted} />}
          {b.rating.count > 0 && <InfoChip icon={Star} text={`${b.rating.average.toFixed(1)} (${b.rating.count})`} bg={colors.goldSoft} fg="#7a5410" />}
          {b.deliveryAvailable && <InfoChip icon={Truck} text="Delivery" bg={shades.softer} fg={shades.ink} />}
          {b.yearEstablished && <InfoChip text={`Since ${b.yearEstablished}`} bg={shades.softer} fg={shades.ink} />}
        </View>
        {b.description && <Text color={colors.textMuted}>{b.description}</Text>}
        {/* No gaps: on a small phone five labels need the full width. */}
        <View style={{ flexDirection: 'row', marginTop: 4 }}>
          {actions.map((a) => (
            <Press key={a.label} onPress={a.run} accessibilityLabel={a.label} style={styles.action}>
              <View style={[styles.actionIcon, { backgroundColor: shades.softer }]}>
                <SectionIcon icon={a.icon} color={shades.ink} size={19} />
              </View>
              <Text variant="caption" weight="semibold" size={11} numberOfLines={1} maxFontSizeMultiplier={1} color={colors.text}>
                {a.label}
              </Text>
            </Press>
          ))}
        </View>
      </View>

      <View style={{ paddingHorizontal: 12, gap: look.flat ? 6 : 14, marginTop: 14 }}>{orderedSections(b.featuredSections).map((key) => content[key]())}</View>
    </View>
  )
}

interface Look {
  page: string
  section: ViewStyle
  serif: boolean
  icons: boolean
  solidIcons: boolean
  flat: boolean
}

const card: ViewStyle = { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, ...shadow.sm }
const LOOKS: Record<string, Look> = {
  classic: { page: colors.mist, section: card, serif: false, icons: true, solidIcons: false, flat: false },
  elegant: { page: '#fbf9fd', section: { backgroundColor: colors.white, borderWidth: 1, borderColor: '#efe8f5' }, serif: true, icons: true, solidIcons: false, flat: false },
  bold: { page: colors.mist, section: card, serif: false, icons: true, solidIcons: true, flat: false },
  minimal: {
    page: colors.white,
    section: { backgroundColor: colors.white, borderBottomWidth: 1, borderColor: colors.border, borderRadius: 0, paddingHorizontal: 6 },
    serif: false,
    icons: false,
    solidIcons: false,
    flat: true,
  },
}

const SectionIcon = ({ icon: Icon, color, size = 18 }: { icon: LucideIcon; color: string; size?: number }) => <Icon size={size} color={color} />

function InfoChip({ icon: Icon, text, bg, fg }: { icon?: LucideIcon; text: string; bg: string; fg: string }) {
  return (
    <View style={[styles.chip, { backgroundColor: bg }]}>
      {Icon && <Icon size={13} color={fg} fill={Icon === Star ? fg : 'none'} />}
      <Text variant="caption" weight="semibold" color={fg}>
        {text}
      </Text>
    </View>
  )
}

function Gallery({ v }: { v: Storefront }) {
  const photos = v.b.gallery
  const [filter, setFilter] = useState<GalleryCategory | ''>('')
  const categories = [...new Set(photos.map((i) => i.category))]
  const shown = photos.map((photo, index) => ({ photo, index })).filter(({ photo }) => !filter || photo.category === filter)
  return (
    <View style={{ gap: 12 }}>
      {categories.length > 1 && <ChipTabs options={[{ value: '', label: 'All' }, ...categories.map((c) => ({ value: c, label: galleryLabel(c) }))]} value={filter} onChange={setFilter} />}
      <Grid min={104} max={5} gap={8}>
        {shown.map(({ photo, index }) => (
          <Press key={photo.url} onPress={() => v.setPhoto(index)} accessibilityLabel={photo.caption ?? `Open photo ${index + 1}`}>
            <Img src={photo.url} style={{ width: '100%', aspectRatio: 1, borderRadius: radius.md }} />
          </Press>
        ))}
      </Grid>
    </View>
  )
}

function Reviews({ v }: { v: Storefront }) {
  const { b } = v
  const max = Math.max(1, ...b.rating.distribution)
  return (
    <View style={{ gap: 14 }}>
      {b.rating.count > 0 ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18 }}>
          <View style={{ alignItems: 'center', gap: 3 }}>
            <Text style={{ fontFamily: fonts.heavy, fontSize: 38, lineHeight: 44 }}>{b.rating.average.toFixed(1)}</Text>
            <Stars value={b.rating.average} size={14} />
            <Text variant="caption">{plural(b.rating.count, 'review')}</Text>
          </View>
          <View style={{ flex: 1, gap: 5 }}>
            {[5, 4, 3, 2, 1].map((star) => (
              <View key={star} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text variant="caption" numberOfLines={1} style={{ width: 28 }}>
                  {star} ★
                </Text>
                <View style={{ flex: 1, height: 7, borderRadius: 4, backgroundColor: colors.soft, overflow: 'hidden' }}>
                  <View style={{ height: 7, borderRadius: 4, width: `${((b.rating.distribution[star - 1] ?? 0) / max) * 100}%`, backgroundColor: colors.gold }} />
                </View>
                <Text variant="caption" style={{ width: 26 }} align="right">
                  {b.rating.distribution[star - 1] ?? 0}
                </Text>
              </View>
            ))}
          </View>
        </View>
      ) : (
        <Text variant="small">No reviews yet — be the first to share your experience.</Text>
      )}
      {b.reviews.map((r, i) => (
        <View key={`${r.createdAt}-${i}`} style={styles.review}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <Text variant="h3" style={{ flexShrink: 1 }}>
              {r.customerName}
            </Text>
            <Stars value={r.rating} size={13} />
            <Text variant="caption" style={{ marginLeft: 'auto' }}>
              {formatDate(r.createdAt)}
            </Text>
          </View>
          {r.comment && <Text variant="small">{r.comment}</Text>}
          {r.ownerReply && (
            <View style={{ borderLeftWidth: 3, borderLeftColor: v.shades.soft, paddingLeft: 10 }}>
              <Text variant="small">
                <Text variant="small" weight="semibold" color={colors.text}>
                  Reply from {b.name}:
                </Text>{' '}
                {r.ownerReply}
              </Text>
            </View>
          )}
        </View>
      ))}
      <Button size="sm" variant="outline" icon={Star} style={{ alignSelf: 'flex-start' }} onPress={() => v.setReviewing(true)}>
        Write a review
      </Button>
    </View>
  )
}

function Info({ v }: { v: Storefront }) {
  const { b } = v
  const today = nowInZone(b.timeZone).day
  const link = (text: string, href: string, event?: TrackableEvent) => (
    <Press key={text} accessibilityRole="link" onPress={() => v.go(href, event)} style={{ minHeight: 30, justifyContent: 'center' }}>
      <Text variant="label" size={14.5} color={v.shades.ink}>
        {text}
      </Text>
    </Press>
  )
  return (
    <View style={{ gap: 18 }}>
      {!!v.address && (
        <Row icon={MapPin} label="Address" v={v}>
          <Text variant="small" color={colors.text}>
            {v.address}
          </Text>
          <MapPreview v={v} height={150} style={{ marginTop: 8 }} />
          {v.directions && (
            <Press accessibilityRole="link" onPress={() => v.go(v.directions, 'DirectionsClick')} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 34 }}>
              <Text variant="label" color={v.shades.ink}>
                Get directions
              </Text>
              <ExternalLink size={14} color={v.shades.ink} />
            </Press>
          )}
        </Row>
      )}
      {(b.phone || b.whatsApp || b.email || v.website) && (
        <Row icon={Phone} label="Contact" v={v}>
          {b.phone && link(b.phone, telHref(b.phone), 'CallClick')}
          {b.whatsApp && link(`WhatsApp ${b.whatsApp}`, whatsAppUrl(b.whatsApp), 'WhatsAppClick')}
          {b.email && link(b.email, mailHref(b.email))}
          {v.website && link(displayUrl(v.website), v.website, 'WebsiteClick')}
        </Row>
      )}
      {(b.paymentMethods.length > 0 || b.deliveryAvailable || b.pickupAvailable) && (
        <Row icon={CreditCard} label="Payments & ordering" v={v}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 4 }}>
            {b.paymentMethods.map((m) => (
              <InfoChip key={m} text={paymentLabel(m)} bg={v.shades.softer} fg={v.shades.ink} />
            ))}
            {b.deliveryAvailable && <InfoChip text="Delivery available" bg={colors.goldSoft} fg="#7a5410" />}
            {b.pickupAvailable && <InfoChip text="Store pickup" bg={colors.goldSoft} fg="#7a5410" />}
          </View>
        </Row>
      )}
      {b.socialLinks.length > 0 && (
        <Row icon={Globe} label="Follow us" v={v}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 16 }}>
            {b.socialLinks.map((l) => {
              const href = safeUrl(l.url)
              return href ? link(l.label || l.platform, href) : null
            })}
          </View>
        </Row>
      )}
      {b.workingHours.length > 0 && (
        <Row icon={Clock} label="Opening hours" v={v}>
          <View style={{ marginTop: 4 }}>
            {DAYS.map((day) => {
              const h = b.workingHours.find((w) => w.day === day)
              const now = day === today
              return (
                <View key={day} style={[styles.hours, now && { backgroundColor: v.shades.softer }]}>
                  <Text variant="small" weight={now ? 'bold' : 'regular'} color={colors.text}>
                    {day}
                  </Text>
                  <Text variant="small" weight={now ? 'bold' : 'regular'} color={colors.text}>
                    {!h || h.isClosed || !h.opens ? 'Closed' : `${h.opens} – ${h.closes}`}
                  </Text>
                </View>
              )
            })}
          </View>
          {b.upcomingSpecialHours.length > 0 && (
            <View style={{ marginTop: 10, gap: 4 }}>
              <Text variant="overline">Special dates</Text>
              {b.upcomingSpecialHours.map((s) => (
                <Text key={s.date} variant="small">
                  <Text variant="small" weight="semibold" color={colors.text}>
                    {formatDate(s.date)}
                  </Text>{' '}
                  — {s.isClosed ? 'Closed' : `${s.opens} – ${s.closes}`}
                  {s.note ? ` · ${s.note}` : ''}
                </Text>
              ))}
            </View>
          )}
        </Row>
      )}
    </View>
  )
}

function Row({ icon: Icon, label, v, children }: { icon: LucideIcon; label: string; v: Storefront; children: ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', gap: 12 }}>
      <Icon size={19} color={v.shades.ink} style={{ marginTop: 1 }} />
      <View style={{ flex: 1 }}>
        <Text variant="overline">{label}</Text>
        {children}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  hero: { marginHorizontal: 12, marginTop: -44, borderRadius: radius.lg, padding: 18, gap: 9 },
  logo: { width: 88, height: 88, marginTop: -58, borderRadius: 22, borderWidth: 4, borderColor: colors.white, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', ...shadow.md },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 5, minHeight: 28, paddingHorizontal: 11, borderRadius: 99 },
  action: { flex: 1, alignItems: 'center', gap: 5, paddingVertical: 4 },
  actionIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  section: { borderRadius: radius.lg, padding: 18 },
  sectionIcon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  offer: { borderRadius: radius.md, borderWidth: 1, borderColor: colors.warningBorder, backgroundColor: '#fffcf5', overflow: 'hidden' },
  offerValue: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99, backgroundColor: colors.gold },
  service: { flexDirection: 'row', gap: 12, paddingVertical: 4 },
  review: { gap: 6, padding: 13, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border },
  hours: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, paddingHorizontal: 8, borderRadius: 8, marginHorizontal: -8 },
})
