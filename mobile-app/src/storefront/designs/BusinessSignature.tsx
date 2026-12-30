import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { Img } from '@/components/ui/Avatar'
import { Grid } from '@/components/ui/Grid'
import { BadgeCheck, Globe, Mail, MapPin, MessageCircle, Navigation, Phone, Send, Star, type LucideIcon } from '@/components/ui/icons'
import { Press } from '@/components/ui/Press'
import { formatDuration } from '@/lib/business'
import { formatMoney } from '@/lib/format'
import { T } from '@/profile/kit'
import { fonts } from '@/theme'
import type { TrackableEvent } from '@/types/business'
import { Anchor, BrandButton, MapPreview } from '../parts'
import type { DesignProps } from '../types'

const INK = '#0f172a'
const MUTED = '#5b6678'
const LINE = '#e5e9f0'

/**
 * Business Signature — cover with a floating logo card, action bar, introduction, services with prices,
 * products, gallery and a map with directions.
 */
export default function BusinessSignature({ v, topInset }: DesignProps) {
  const { b, shades } = v
  const actions = [
    v.call && { label: 'Call', icon: Phone, href: v.call, event: 'CallClick' },
    v.whatsapp() && { label: 'WhatsApp', icon: MessageCircle, href: v.whatsapp(), event: 'WhatsAppClick' },
    v.email && { label: 'Email', icon: Mail, href: v.email },
    v.directions && { label: 'Directions', icon: Navigation, href: v.directions, event: 'DirectionsClick' },
    v.website && { label: 'Website', icon: Globe, href: v.website, event: 'WebsiteClick' },
  ].filter((a): a is { label: string; icon: LucideIcon; href: string; event?: TrackableEvent } => !!a)

  return (
    <View style={{ backgroundColor: '#f6f8fb', paddingBottom: 30 }}>
      <View style={{ height: 210 + topInset, backgroundImage: `linear-gradient(135deg, ${shades.brand}, ${INK})`, overflow: 'hidden' }}>
        {v.cover && <Img src={v.cover} style={StyleSheet.absoluteFill} />}
        <View style={[StyleSheet.absoluteFill, { backgroundImage: 'linear-gradient(180deg, rgba(15,23,42,0.35) 0%, rgba(15,23,42,0) 40%, rgba(15,23,42,0.45) 100%)' }]} />
      </View>

      <View style={{ marginTop: -56, paddingHorizontal: 18, gap: 12 }}>
        <View style={styles.logo}>
          {v.logo ? (
            <Img src={v.logo} label={`${b.name} logo`} contentFit="contain" style={{ width: '100%', height: '100%', backgroundColor: '#fff' }} />
          ) : (
            <T f={fonts.heavy} s={30} c={shades.ink}>
              {b.name.slice(0, 2).toUpperCase()}
            </T>
          )}
        </View>
        <View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
            <T heading f={fonts.heavy} s={25} c={INK} lh={1.2} style={{ flexShrink: 1 }}>
              {b.name}
            </T>
            {b.isVerified && <BadgeCheck size={23} color={shades.ink} accessibilityLabel="Verified business" />}
          </View>
          <T f={fonts.regular} s={14} c={MUTED} style={{ marginTop: 4 }}>
            {[b.categoryName, b.city, b.yearEstablished && `Since ${b.yearEstablished}`].filter(Boolean).join(' · ')}
          </T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 9 }}>
            {v.open && (
              <View style={[styles.badge, v.open.isOpen && { backgroundColor: '#e7f8ee' }]}>
                <T f={fonts.semibold} s={12} c={v.open.isOpen ? '#15803d' : '#334155'}>
                  {v.open.label}
                </T>
              </View>
            )}
            {b.rating.count > 0 && (
              <View style={styles.badge}>
                <Star size={12} color="#334155" fill="#334155" />
                <T f={fonts.semibold} s={12} c="#334155">
                  {b.rating.average.toFixed(1)} ({b.rating.count})
                </T>
              </View>
            )}
          </View>
        </View>
        {actions.length > 0 && (
          <View style={{ flexDirection: 'row', gap: 6, marginTop: 4 }}>
            {actions.map((a) => (
              <Press key={a.label} onPress={() => v.go(a.href, a.event)} accessibilityLabel={a.label} style={styles.action}>
                <View style={[styles.actionIcon, { backgroundColor: shades.soft }]}>
                  <a.icon size={19} color={shades.ink} />
                </View>
                <T f={fonts.semibold} s={11} c={INK} n={1} max={1}>
                  {a.label}
                </T>
              </Press>
            ))}
          </View>
        )}

        {b.description && (
          <Block title={`About ${b.name}`}>
            <T f={fonts.regular} s={15} c="#334155" lh={1.7}>
              {b.description}
            </T>
          </Block>
        )}

        {b.services.length > 0 && (
          <Anchor id="services">
            <Block title="Services">
              <View style={{ gap: 12 }}>
                {b.services.map((s) => (
                  <View key={s.id} style={styles.card}>
                    {s.imageUrl && <Img src={s.imageUrl} style={{ width: '100%', aspectRatio: 16 / 9 }} />}
                    <View style={{ padding: 16, gap: 5 }}>
                      <T f={fonts.bold} s={16} c={INK}>
                        {s.name}
                      </T>
                      {s.description && (
                        <T f={fonts.regular} s={14} c={MUTED} lh={1.55}>
                          {s.description}
                        </T>
                      )}
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
                        <T f={fonts.bold} s={15} c={shades.ink}>
                          {s.priceInPaise == null ? (s.priceNote ?? '') : formatMoney(s.priceInPaise, s.currency)}
                        </T>
                        {!!s.durationMinutes && (
                          <T f={fonts.regular} s={12} c={MUTED}>
                            {formatDuration(s.durationMinutes)}
                          </T>
                        )}
                      </View>
                      <Press onPress={() => v.enquire('service', s.id, `Enquiry about ${s.name}`)} accessibilityLabel={`Enquire about ${s.name}`} style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 34 }}>
                        <T f={fonts.bold} s={14} c={shades.ink}>
                          Enquire
                        </T>
                        <Send size={14} color={shades.ink} />
                      </Press>
                    </View>
                  </View>
                ))}
              </View>
            </Block>
          </Anchor>
        )}

        {b.featuredProducts.length > 0 && (
          <Anchor id="products">
            <Block title="Products">
              <Grid>
                {b.featuredProducts.map((p) => (
                  <Press key={p.id} onPress={() => v.openProduct(p)} accessibilityLabel={p.name} style={[styles.card, { padding: 10, gap: 6 }]}>
                    {p.images[0] ? <Img src={p.images[0]} style={styles.productImage} /> : <View style={styles.productImage} />}
                    <T f={fonts.bold} s={14} c={INK} n={2}>
                      {p.name}
                    </T>
                    {p.priceInPaise != null && (
                      <T f={fonts.bold} s={14.5} c={shades.ink}>
                        {formatMoney(p.discountPriceInPaise ?? p.priceInPaise, p.currency)}
                      </T>
                    )}
                  </Press>
                ))}
              </Grid>
              {b.totalProducts > b.featuredProducts.length && !v.preview && (
                <Press onPress={() => v.setBrowsing(true)} style={{ alignSelf: 'center', minHeight: 44, justifyContent: 'center' }}>
                  <T f={fonts.bold} s={14.5} c={shades.ink}>
                    View all {b.totalProducts} products →
                  </T>
                </Press>
              )}
            </Block>
          </Anchor>
        )}

        {b.gallery.length > 0 && (
          <Anchor id="gallery">
            <Block title="Gallery">
              <View style={{ gap: 8 }}>
                <Press onPress={() => v.setPhoto(0)} accessibilityLabel={b.gallery[0]!.caption ?? 'Open photo 1'}>
                  <Img src={b.gallery[0]!.url} style={{ width: '100%', aspectRatio: 4 / 3, borderRadius: 12 }} />
                </Press>
                <Grid gap={8}>
                  {b.gallery.slice(1, 9).map((g, i) => (
                    <Press key={g.url} onPress={() => v.setPhoto(i + 1)} accessibilityLabel={g.caption ?? `Open photo ${i + 2}`}>
                      <Img src={g.url} style={{ width: '100%', aspectRatio: 1, borderRadius: 12 }} />
                    </Press>
                  ))}
                </Grid>
              </View>
            </Block>
          </Anchor>
        )}

        {(!!v.address || v.map) && (
          <View style={[styles.card, { padding: 18, marginTop: 22 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <MapPin size={20} color={shades.ink} />
              <T heading f={fonts.bold} s={19} c={INK}>
                Location
              </T>
            </View>
            {!!v.address && (
              <T f={fonts.regular} s={15} c="#334155" lh={1.6}>
                {v.address}
              </T>
            )}
            <MapPreview v={v} style={{ marginVertical: 14 }} />
            {v.directions && (
              <BrandButton v={v} icon={Navigation} onPress={() => v.go(v.directions, 'DirectionsClick')} style={{ alignSelf: 'flex-start' }}>
                Get directions
              </BrandButton>
            )}
          </View>
        )}
      </View>
    </View>
  )
}

const Block = ({ title, children }: { title: string; children: ReactNode }) => (
  <View style={{ marginTop: 22 }}>
    <T heading f={fonts.bold} s={20} c={INK} style={{ marginBottom: 13 }}>
      {title}
    </T>
    {children}
  </View>
)

const styles = StyleSheet.create({
  logo: { width: 108, height: 108, borderRadius: 22, borderWidth: 4, borderColor: '#fff', backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', boxShadow: '0 14px 34px -14px rgba(15, 23, 42, 0.45)' },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99, backgroundColor: '#eef2f7' },
  action: { flex: 1, alignItems: 'center', gap: 6, paddingVertical: 11, backgroundColor: '#fff', borderWidth: 1, borderColor: LINE, borderRadius: 14 },
  actionIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: '#fff', borderWidth: 1, borderColor: LINE, borderRadius: 16, overflow: 'hidden' },
  productImage: { width: '100%', aspectRatio: 1, borderRadius: 12, backgroundColor: '#eef2f7' },
})
