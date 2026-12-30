import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { Img } from '@/components/ui/Avatar'
import { Grid } from '@/components/ui/Grid'
import { BadgeCheck, Building2, Calendar, Globe, Layers, Mail, MapPin, MessageCircle, Navigation, Phone, Star, Users, type LucideIcon } from '@/components/ui/icons'
import { Press } from '@/components/ui/Press'
import { displayUrl } from '@/lib/url'
import { T } from '@/profile/kit'
import { fonts } from '@/theme'
import type { TrackableEvent } from '@/types/business'
import { Anchor, BrandButton, MapPreview } from '../parts'
import type { DesignProps } from '../types'

const INK = '#0b1b2e'
const MUTED = '#586579'
const LINE = '#dfe5ee'

/**
 * Corporate Enterprise — organisation page: identity band, key facts, company story, departments (from services),
 * a contact directory, the office with its map and a workplace gallery.
 */
export default function CorporateEnterprise({ v, topInset }: DesignProps) {
  const { b, shades } = v
  const on = shades.on
  const facts = [
    b.yearEstablished && { icon: Calendar, label: 'Established', value: String(b.yearEstablished) },
    b.city && { icon: MapPin, label: 'Headquarters', value: [b.city, b.country].filter(Boolean).join(', ') },
    { icon: Building2, label: 'Industry', value: b.subcategoryName ?? b.categoryName },
    b.services.length > 0 && { icon: Layers, label: 'Departments', value: String(b.services.length) },
    b.rating.count > 0 && { icon: Star, label: 'Client rating', value: `${b.rating.average.toFixed(1)} / 5` },
  ].filter((f): f is { icon: LucideIcon; label: string; value: string } => !!f)

  const directory = [
    v.call && { icon: Phone, label: 'Main line', value: b.phone!, href: v.call, event: 'CallClick' },
    v.email && { icon: Mail, label: 'General enquiries', value: b.email!, href: v.email },
    v.whatsapp() && { icon: MessageCircle, label: 'WhatsApp desk', value: b.whatsApp!, href: v.whatsapp(), event: 'WhatsAppClick' },
    v.website && { icon: Globe, label: 'Website', value: displayUrl(v.website), href: v.website, event: 'WebsiteClick' },
  ].filter((d): d is { icon: LucideIcon; label: string; value: string; href: string; event?: TrackableEvent } => !!d)

  return (
    <View style={{ backgroundColor: '#f4f6f9' }}>
      <View style={{ backgroundColor: shades.brand, overflow: 'hidden', paddingTop: topInset + 62, paddingBottom: 58, paddingHorizontal: 20 }}>
        {v.cover && <Img src={v.cover} style={[StyleSheet.absoluteFill, { opacity: 0.18 }]} />}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <View style={styles.logo}>{v.logo ? <Img src={v.logo} label={`${b.name} logo`} contentFit="contain" style={{ width: '100%', height: '100%', backgroundColor: '#fff' }} /> : <Building2 size={34} color={shades.ink} />}</View>
          <View style={{ flex: 1 }}>
            <T f={fonts.semibold} s={12} c={on} ls={1.8} up style={{ opacity: 0.82, marginBottom: 5 }}>
              {b.categoryName}
            </T>
            <T heading f={fonts.heavy} s={27} c={on} lh={1.16}>
              {b.name}
            </T>
            {b.isVerified && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 }}>
                <BadgeCheck size={18} color={on} />
                <T f={fonts.semibold} s={12.5} c={on}>
                  Verified organisation
                </T>
              </View>
            )}
          </View>
        </View>
      </View>

      <View style={{ marginTop: -30, paddingHorizontal: 16 }}>
        <View style={styles.facts}>
          <Grid gap={0}>
            {facts.map((f) => (
              <View key={f.label} style={styles.fact}>
                <f.icon size={18} color={shades.ink} style={{ marginBottom: 4 }} />
                <T f={fonts.medium} s={11.5} c={MUTED} ls={0.7} up>
                  {f.label}
                </T>
                <T f={fonts.bold} s={15.5} c={INK}>
                  {f.value}
                </T>
              </View>
            ))}
          </Grid>
        </View>

        {b.description && (
          <Block title="Who we are" color={shades.brand}>
            <T f={fonts.regular} s={15} c="#2c3a4f" lh={1.75}>
              {b.description}
            </T>
          </Block>
        )}

        {b.services.length > 0 && (
          <Anchor id="services">
            <Block title="Departments & capabilities" icon={Users} color={shades.brand}>
              <View style={{ gap: 12 }}>
                {b.services.map((d, i) => (
                  <View key={d.id} style={styles.card}>
                    <T f={fonts.heavy} s={13} c={shades.ink} ls={1}>
                      {String(i + 1).padStart(2, '0')}
                    </T>
                    <T f={fonts.bold} s={17} c={INK} style={{ marginTop: 4 }}>
                      {d.name}
                    </T>
                    {d.description && (
                      <T f={fonts.regular} s={14} c={MUTED} lh={1.6} style={{ marginTop: 3 }}>
                        {d.description}
                      </T>
                    )}
                    <Press onPress={() => v.enquire('service', d.id, `Enquiry for ${d.name}`)} accessibilityLabel={`Contact the ${d.name} team`} style={{ alignSelf: 'flex-start', minHeight: 36, justifyContent: 'center' }}>
                      <T f={fonts.bold} s={14} c={shades.ink}>
                        Contact this team →
                      </T>
                    </Press>
                  </View>
                ))}
              </View>
            </Block>
          </Anchor>
        )}

        {b.featuredProducts.length > 0 && (
          <Anchor id="products">
            <Block title="Products" color={shades.brand}>
              <View style={{ gap: 8 }}>
                {b.featuredProducts.map((p) => (
                  <Press key={p.id} onPress={() => v.openProduct(p)} accessibilityLabel={p.name} style={[styles.card, { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 }]}>
                    {p.images[0] && <Img src={p.images[0]} style={{ width: 54, height: 54, borderRadius: 10 }} />}
                    <T f={fonts.semibold} s={15} c={INK} style={{ flex: 1 }}>
                      {p.name}
                    </T>
                    <T f={fonts.bold} s={18} c={shades.ink}>
                      →
                    </T>
                  </Press>
                ))}
              </View>
            </Block>
          </Anchor>
        )}

        {directory.length > 0 && (
          <Block title="Contact directory" color={shades.brand}>
            <View style={[styles.card, { padding: 0 }]}>
              {directory.map((d, i) => (
                <Press key={d.label} onPress={() => v.go(d.href, d.event)} accessibilityRole="link" accessibilityLabel={`${d.label}: ${d.value}`} style={[styles.entry, i > 0 && { borderTopWidth: 1, borderTopColor: LINE }]}>
                  <View style={[styles.entryIcon, { backgroundColor: shades.softer }]}>
                    <d.icon size={18} color={shades.ink} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <T f={fonts.regular} s={12} c={MUTED}>
                      {d.label}
                    </T>
                    <T f={fonts.semibold} s={15} c={INK}>
                      {d.value}
                    </T>
                  </View>
                </Press>
              ))}
            </View>
          </Block>
        )}

        {(!!v.address || v.map) && (
          <Block title="Offices" color={shades.brand}>
            <View style={styles.card}>
              <T f={fonts.bold} s={16} c={INK}>
                Head office
              </T>
              {!!v.address && (
                <T f={fonts.regular} s={14.5} c="#2c3a4f" lh={1.6} style={{ marginTop: 4 }}>
                  {v.address}
                </T>
              )}
              <MapPreview v={v} style={{ marginTop: 12 }} />
              {v.directions && (
                <BrandButton v={v} icon={Navigation} onPress={() => v.go(v.directions, 'DirectionsClick')} style={{ alignSelf: 'flex-start', marginTop: 12 }}>
                  Directions
                </BrandButton>
              )}
            </View>
          </Block>
        )}

        {b.gallery.length > 0 && (
          <Anchor id="gallery">
            <Block title={`Inside ${b.name}`} color={shades.brand}>
              <Grid gap={10}>
                {b.gallery.slice(0, 6).map((g, i) => (
                  <Press key={g.url} onPress={() => v.setPhoto(i)} accessibilityLabel={g.caption ?? `Open photo ${i + 1}`}>
                    <Img src={g.url} style={{ width: '100%', aspectRatio: 4 / 3, borderRadius: 12 }} />
                    {g.caption && (
                      <T f={fonts.regular} s={12.5} c={MUTED} style={{ marginTop: 5 }}>
                        {g.caption}
                      </T>
                    )}
                  </Press>
                ))}
              </Grid>
            </Block>
          </Anchor>
        )}

        <T f={fonts.regular} s={12.5} c={MUTED} a="center" style={{ paddingVertical: 26 }}>
          © {new Date().getFullYear()} {b.name}
        </T>
      </View>
    </View>
  )
}

function Block({ title, icon: Icon, color, children }: { title: string; icon?: LucideIcon; color: string; children: ReactNode }) {
  return (
    <View style={{ marginTop: 34 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9, paddingLeft: 12, borderLeftWidth: 4, borderLeftColor: color, marginBottom: 15 }}>
        {Icon && <Icon size={19} color={color} />}
        <T heading f={fonts.bold} s={20} c={INK} style={{ flex: 1 }}>
          {title}
        </T>
      </View>
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  logo: { width: 78, height: 78, borderRadius: 16, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  facts: { borderRadius: 14, overflow: 'hidden', backgroundColor: '#fff', borderWidth: 1, borderColor: LINE },
  // Cell lines sit on the outer edge too, where the rounded border hides them.
  fact: { padding: 15, gap: 2, minHeight: 92, borderRightWidth: 1, borderBottomWidth: 1, borderColor: LINE, marginRight: -1, marginBottom: -1 },
  card: { backgroundColor: '#fff', borderWidth: 1, borderColor: LINE, borderRadius: 14, padding: 16, overflow: 'hidden' },
  entry: { flexDirection: 'row', alignItems: 'center', gap: 13, padding: 13 },
  entryIcon: { width: 40, height: 40, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
})
