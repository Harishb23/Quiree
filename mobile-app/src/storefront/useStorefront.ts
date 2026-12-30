import { useMemo, useState } from 'react'
import { publicBusinessApi } from '@/api/businessApi'
import { useUi } from '@/context/UiContext'
import { directionsUrl, fullAddress, openState, whatsAppUrl } from '@/lib/business'
import { brandShades } from '@/lib/color'
import { openUrl, shareLink } from '@/lib/share'
import { assetUrl, mailHref, safeUrl, telHref } from '@/lib/url'
import type { PublicBusiness, PublicProduct, SectionKey, TrackableEvent } from '@/types/business'

export interface RelatedOption {
  /** "product:{id}" or "service:{id}" */
  value: string
  label: string
}

export interface EnquiryPreset {
  open: boolean
  related: string
  subject: string
  /** Gives every opened form a fresh start. */
  nonce: number
}

const ALL_SECTIONS: SectionKey[] = ['offers', 'products', 'services', 'gallery', 'reviews', 'info']

/** The sections the owner chose, in their order; all of them when none were chosen. */
export function orderedSections(featured: SectionKey[]): SectionKey[] {
  const chosen = featured.filter((s) => ALL_SECTIONS.includes(s))
  return chosen.length ? chosen : ALL_SECTIONS
}

/** Map of the business's location (no key needed). */
export function mapEmbedUrl(b: PublicBusiness): string | null {
  if (b.latitude != null && b.longitude != null) return `https://maps.google.com/maps?q=${b.latitude},${b.longitude}&z=15&output=embed`
  const q = [b.addressLine1, b.city, b.state, b.country].filter(Boolean).join(', ')
  return q ? `https://maps.google.com/maps?q=${encodeURIComponent(`${b.name}, ${q}`)}&z=15&output=embed` : null
}

/** Everything a storefront design needs: tidy data, links that are counted, and what is currently open. */
export function useStorefront({ business: b, preview = false, still = false }: { business: PublicBusiness; preview?: boolean; still?: boolean }) {
  const ui = useUi()
  const [product, setProduct] = useState<PublicProduct | null>(null)
  const [productOpen, setProductOpen] = useState(false)
  const [enquiry, setEnquiry] = useState<EnquiryPreset | null>(null)
  const [extra, setExtra] = useState<RelatedOption | null>(null)
  const [browsing, setBrowsing] = useState(false)
  const [reviewing, setReviewing] = useState(false)
  const [photo, setPhoto] = useState<number | null>(null)

  const silent = preview || still
  const track = (type: TrackableEvent, productId?: string) => {
    if (!silent) publicBusinessApi.track(b.slug, type, productId)
  }

  const options = useMemo<RelatedOption[]>(() => {
    const list = [
      ...b.services.map((s) => ({ value: `service:${s.id}`, label: `Service · ${s.name}` })),
      ...b.featuredProducts.map((p) => ({ value: `product:${p.id}`, label: `Product · ${p.name}` })),
    ]
    if (extra && !list.some((o) => o.value === extra.value)) list.push(extra)
    return list
  }, [b.services, b.featuredProducts, extra])

  const website = safeUrl(b.website) ?? null
  // Only offer directions when we can actually locate the shop (a city alone isn't enough).
  const directions = b.mapsUrl || (b.latitude != null && b.longitude != null) || b.addressLine1 ? directionsUrl(b) : null

  function enquire(kind: 'product' | 'service' | 'general' = 'general', id = '', subject = '') {
    if (kind === 'product') {
      const name = product?.id === id ? product.name : b.featuredProducts.find((p) => p.id === id)?.name
      if (name) setExtra({ value: `product:${id}`, label: `Product · ${name}` })
    }
    setProductOpen(false)
    setBrowsing(false)
    setEnquiry({ open: true, related: kind === 'general' ? '' : `${kind}:${id}`, subject, nonce: Date.now() })
  }

  return {
    b,
    preview,
    still,
    shades: useMemo(() => brandShades(b.brandColor), [b.brandColor]),
    logo: assetUrl(b.logoUrl) ?? null,
    cover: assetUrl(b.coverUrl) ?? null,
    website,
    address: fullAddress(b),
    directions,
    map: mapEmbedUrl(b),
    open: useMemo(() => openState(b.workingHours, b.upcomingSpecialHours, b.timeZone), [b.workingHours, b.upcomingSpecialHours, b.timeZone]),
    call: b.phone ? telHref(b.phone) : null,
    email: b.email ? mailHref(b.email) : null,
    whatsapp: (text?: string) => (b.whatsApp ? whatsAppUrl(b.whatsApp, text ?? `Hi ${b.name}!`) : null),
    track,
    /** Opens a link and counts the tap. */
    go: (href: string | null, event?: TrackableEvent) => {
      if (!href) return
      if (event) track(event)
      void openUrl(href).then((ok) => {
        if (!ok) ui.toast.error('Nothing on this phone can open that link.')
      })
    },
    share: async () => {
      track('ShareClick')
      const result = await shareLink(b.publicUrl, b.name, b.description ?? undefined)
      if (result === 'copied') ui.toast.success('Link copied to clipboard.')
    },
    product,
    productOpen,
    openProduct: (p: PublicProduct) => {
      setProduct(p)
      setProductOpen(true)
      track('ProductView', p.id)
    },
    closeProduct: () => setProductOpen(false),
    enquiry,
    options,
    enquire,
    closeEnquiry: () => setEnquiry((e) => (e ? { ...e, open: false } : e)),
    browsing,
    setBrowsing,
    reviewing,
    setReviewing,
    photo,
    setPhoto,
  }
}

export type Storefront = ReturnType<typeof useStorefront>
