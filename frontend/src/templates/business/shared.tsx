import { useMemo, useRef, useState } from 'react'
import { publicBusinessApi } from '../../api/businessApi'
import { directionsUrl, fullAddress, openState, whatsAppUrl } from '../../lib/business'
import { assetUrl, mailHref, safeUrl, telHref } from '../../lib/url'
import type { PublicBusiness, PublicProduct, TrackableEvent } from '../../types/business'
import type { RelatedOption } from '../../components/business/storefront/StorefrontForms'

export interface BusinessTemplateProps {
  business: PublicBusiness
  /** Owner preview / marketplace thumbnail: no analytics, no forms submit. */
  preview?: boolean
  /** Miniature rendering (gallery thumbnails). */
  compact?: boolean
}

/** Map embed for the business location (no API key needed). */
export function mapEmbedUrl(b: PublicBusiness): string | null {
  if (b.latitude != null && b.longitude != null) return `https://maps.google.com/maps?q=${b.latitude},${b.longitude}&z=15&output=embed`
  const q = [b.addressLine1, b.city, b.state, b.country].filter(Boolean).join(', ')
  return q ? `https://maps.google.com/maps?q=${encodeURIComponent(`${b.name}, ${q}`)}&z=15&output=embed` : null
}

/** Shared derived data + behaviour for business storefront templates (the data model is the same for all). */
export function useBusinessView({ business: b, preview }: BusinessTemplateProps) {
  const [openProduct, setOpenProduct] = useState<PublicProduct | null>(null)
  const [enquiryPreset, setEnquiryPreset] = useState<{ related: string; subject: string; nonce: number } | null>(null)
  const enquiryRef = useRef<HTMLElement>(null)

  const track = (type: TrackableEvent, productId?: string) => {
    if (!preview) publicBusinessApi.track(b.slug, type, productId)
  }
  const open = useMemo(() => openState(b.workingHours, b.upcomingSpecialHours, b.timeZone), [b.workingHours, b.upcomingSpecialHours, b.timeZone])
  const directions = b.mapsUrl || (b.latitude != null && b.longitude != null) || b.addressLine1 ? directionsUrl(b) : null

  const enquiryOptions: RelatedOption[] = useMemo(
    () => [
      ...b.services.map((s) => ({ value: `service:${s.id}`, label: `Service · ${s.name}` })),
      ...b.featuredProducts.map((p) => ({ value: `product:${p.id}`, label: `Product · ${p.name}` })),
    ],
    [b.services, b.featuredProducts],
  )

  function enquireAbout(kind: 'product' | 'service' | 'general', id: string, name: string) {
    setEnquiryPreset({ related: kind === 'general' ? '' : `${kind}:${id}`, subject: name, nonce: Date.now() })
    setOpenProduct(null)
    setTimeout(() => enquiryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
  }

  return {
    b,
    logo: assetUrl(b.logoUrl) ?? null,
    cover: assetUrl(b.coverUrl) ?? null,
    website: safeUrl(b.website) ?? null,
    address: fullAddress(b),
    directions,
    map: mapEmbedUrl(b),
    open,
    call: b.phone ? telHref(b.phone) : null,
    email: b.email ? mailHref(b.email) : null,
    whatsapp: (text?: string) => (b.whatsApp ? whatsAppUrl(b.whatsApp, text ?? `Hi ${b.name}!`) : null),
    track,
    openProduct,
    setOpenProduct: (p: PublicProduct | null) => {
      setOpenProduct(p)
      if (p) track('ProductView', p.id)
    },
    enquiryPreset,
    enquiryRef,
    enquiryOptions,
    enquireAbout,
  }
}
