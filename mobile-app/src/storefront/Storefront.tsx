import { createElement, useCallback, useEffect, useMemo, useRef, useState, type ComponentRef, type ComponentType } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { FadeIn, FadeOut } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { publicBusinessApi } from '@/api/businessApi'
import { IconButton } from '@/components/ui/Button'
import { ArrowLeft, CalendarDays, MessageCircle, Phone, Send, Share2, X } from '@/components/ui/icons'
import { LogoMark } from '@/components/ui/Logo'
import { MotionView } from '@/components/ui/MotionView'
import { PageClock } from '@/components/ui/PageClock'
import { Press } from '@/components/ui/Press'
import { Text } from '@/components/ui/Text'
import { config } from '@/config'
import { colors, shadow } from '@/theme'
import type { PublicBusiness } from '@/types/business'
import BusinessSignature from './designs/BusinessSignature'
import CorporateEnterprise from './designs/CorporateEnterprise'
import RestaurantPro from './designs/RestaurantPro'
import { AnchorContext, BrandButton } from './parts'
import { isWebDesign } from '@/web/drawnInApp'
import { hasPhonePictures } from '@/web/pageScript'
import { ShopWeb } from '@/web/ShopWeb'
import { StorefrontSheets } from './Sheets'
import { ThemedStorefront } from './ThemedStorefront'
import type { DesignProps } from './types'
import { useStorefront } from './useStorefront'

/** Premium storefronts; keys match the templates in the admin panel. Any other business gets the built-in themed page. */
const DESIGNS: Record<string, ComponentType<DesignProps>> = {
  'business-signature': BusinessSignature,
  'restaurant-pro': RestaurantPro,
  'corporate-enterprise': CorporateEnterprise,
}

/** The storefront in the design the owner chose. */
const Design = ({ design, ...props }: DesignProps & { design: string | null | undefined }) => createElement((design && DESIGNS[design]) || ThemedStorefront, props)

/** Where a campaign QR code should land: a product, an offer, the enquiry form… */
export interface StorefrontTarget {
  open: string
  id?: string
}

interface Props {
  business: PublicBusiness
  /** Owner's preview: nothing is counted and forms are switched off. */
  preview?: boolean
  target?: StorefrontTarget | null
  onExit?: () => void
  /** Tapped "Powered by Quiree". */
  onPoweredBy?: () => void
  /** Preview shown inside a sheet: no safe area above it, and closing is the sheet's job. */
  embedded?: boolean
}

/** A business's public page: the design the owner picked, with the main actions pinned at the bottom. */
export function StorefrontPage(props: Props) {
  const { business, preview = false, target, onExit, embedded = false } = props
  // Every design opens as on the website, with the opening scene. Without internet, or while a picture is on the
  // phone only, the app draws what it can itself.
  const [failed, setFailed] = useState(false)
  const web = useMemo(() => isWebDesign(business.templateKey) || !hasPhonePictures(business), [business])
  if (!failed && !embedded && web) return <ShopWeb business={business} preview={preview} target={target} onExit={onExit} onFail={() => setFailed(true)} />
  return <OwnStorefront {...props} />
}

function OwnStorefront({ business, preview = false, target, onExit, onPoweredBy, embedded = false }: Props) {
  const v = useStorefront({ business, preview })
  const insets = useSafeAreaInsets()
  const top = embedded ? 0 : insets.top
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null)
  const content = useRef<ComponentRef<typeof View>>(null)
  const anchors = useRef(new Map<string, ComponentRef<typeof View>>())
  const [scrolled, setScrolled] = useState(false)
  const restaurant = business.templateKey === 'restaurant-pro'
  const themed = !business.templateKey || !DESIGNS[business.templateKey]

  const register = useCallback((id: string, node: unknown) => {
    if (node) anchors.current.set(id, node as ComponentRef<typeof View>)
    else anchors.current.delete(id)
  }, [])

  /** Scrolls to a section; false when this design doesn't have it. */
  function jump(id: string): boolean {
    const node = anchors.current.get(id)
    if (!node || !content.current) return false
    node.measureLayout(content.current, (_x, y) => scroller.current?.scrollTo({ y: Math.max(0, y - top - 62), animated: true }))
    return true
  }

  // Campaign QR codes land on one thing: a product, the offers, the enquiry form…
  useEffect(() => {
    if (!target?.open || preview) return
    const timer = setTimeout(() => {
      const { open, id } = target
      if (open === 'product' && id) {
        const known = business.featuredProducts.find((p) => p.id === id)
        if (known) v.openProduct(known)
        else publicBusinessApi.product(business.slug, id).then(v.openProduct, () => jump('products'))
      } else if (open === 'products') {
        jump('products')
        if (!restaurant) v.setBrowsing(true)
      } else if (open === 'enquiry') v.enquire()
      else if (open === 'reviews') {
        if (!jump('reviews')) v.setReviewing(true)
      } else jump(open === 'offer' ? 'offers' : open)
    }, 350)
    return () => clearTimeout(timer)
    // Once per visit only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const whatsapp = v.whatsapp(restaurant ? `Hi ${business.name}! I'd like to place an order.` : undefined)
  const darkCover = !themed || !!v.cover || business.theme === 'bold'

  return (
    <View style={{ flex: 1, backgroundColor: themed && business.theme === 'minimal' ? colors.white : '#f6f5fa' }}>
      {!embedded && <PageClock style={!scrolled && darkCover ? 'light' : 'dark'} />}
      <ScrollView ref={scroller} onScroll={(e) => setScrolled(e.nativeEvent.contentOffset.y > 110)} scrollEventThrottle={32} contentContainerStyle={{ paddingBottom: 14 }}>
        <View ref={content} collapsable={false} style={styles.content}>
          <AnchorContext.Provider value={register}>
            <Design design={business.templateKey} v={v} topInset={top} jump={jump} />
          </AnchorContext.Provider>
          <Press onPress={onPoweredBy} disabled={!onPoweredBy} accessibilityRole="link" accessibilityLabel={`Powered by ${config.appName}`} style={styles.powered}>
            <LogoMark size={20} />
            <Text variant="caption">Powered by {config.appName}</Text>
          </Press>
        </View>
      </ScrollView>

      {preview && (
        <View pointerEvents="none" style={[styles.ribbon, { top: top + 16 }]}>
          <Text variant="caption" weight="semibold" color={colors.white}>
            Preview — not visible to customers
          </Text>
        </View>
      )}

      {!embedded &&
        (scrolled ? (
          <MotionView entering={FadeIn.duration(160)} exiting={FadeOut.duration(120)} style={[styles.header, { paddingTop: top + 6 }]}>
            <IconButton icon={preview ? X : ArrowLeft} label={preview ? 'Close preview' : 'Back'} tone="soft" onPress={onExit} />
            <Text variant="h3" numberOfLines={1} style={{ flex: 1 }}>
              {business.name}
            </Text>
            <IconButton icon={Share2} label="Share" tone="soft" onPress={() => void v.share()} />
          </MotionView>
        ) : (
          <View pointerEvents="box-none" style={[styles.floating, { top: top + 8 }]}>
            <IconButton icon={preview ? X : ArrowLeft} label={preview ? 'Close preview' : 'Back'} onPress={onExit} style={styles.round} />
            {!themed && <IconButton icon={Share2} label="Share" onPress={() => void v.share()} style={styles.round} />}
          </View>
        ))}

      <View style={[styles.bar, { paddingBottom: (embedded ? 0 : insets.bottom) + 10 }]}>
        {restaurant ? (
          <>
            <BrandButton v={v} icon={CalendarDays} bg="#c8ab78" fg="#0f0c09" style={{ flex: 1, paddingHorizontal: 8 }} onPress={() => v.enquire('general', '', 'Table reservation')}>
              Reserve
            </BrandButton>
            {whatsapp && (
              <BrandButton v={v} icon={MessageCircle} bg="#25d366" fg="#062e17" style={{ flex: 1.7, paddingHorizontal: 8 }} onPress={() => v.go(whatsapp, 'WhatsAppClick')}>
                Order on WhatsApp
              </BrandButton>
            )}
          </>
        ) : (
          <>
            {v.call && <IconButton icon={Phone} label="Call" tone="outline" size={48} color={v.shades.ink} onPress={() => v.go(v.call, 'CallClick')} />}
            {whatsapp && <IconButton icon={MessageCircle} label="WhatsApp" tone="outline" size={48} color={v.shades.ink} onPress={() => v.go(whatsapp, 'WhatsAppClick')} />}
            <BrandButton v={v} icon={Send} style={{ flex: 1 }} onPress={() => v.enquire()}>
              Send an enquiry
            </BrandButton>
          </>
        )}
      </View>
      <StorefrontSheets v={v} />
    </View>
  )
}

/** Unmoving storefront for thumbnails: no scrolling, no maps, nothing counted. */
export function StorefrontStill({ business }: { business: PublicBusiness }) {
  const v = useStorefront({ business, preview: true, still: true })
  return <Design design={business.templateKey} v={v} topInset={0} jump={() => false} />
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 760, alignSelf: 'center' },
  powered: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 48 },
  ribbon: { position: 'absolute', alignSelf: 'center', paddingHorizontal: 13, paddingVertical: 6, borderRadius: 99, backgroundColor: 'rgba(38, 20, 58, 0.86)' },
  header: { position: 'absolute', left: 0, right: 0, top: 0, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingBottom: 8, backgroundColor: 'rgba(255,255,255,0.98)', borderBottomWidth: 1, borderBottomColor: colors.border },
  floating: { position: 'absolute', left: 14, right: 14, flexDirection: 'row', justifyContent: 'space-between' },
  round: { backgroundColor: 'rgba(255,255,255,0.94)', borderRadius: 99, ...shadow.sm },
  bar: { flexDirection: 'row', gap: 10, paddingHorizontal: 14, paddingTop: 10, backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.border },
})
