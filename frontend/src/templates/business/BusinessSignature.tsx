import type { ReactNode } from 'react'
import { BadgeCheck, Globe, Mail, MapPin, MessageCircle, Navigation, Phone, Send, Star } from 'lucide-react'
import { formatMoney } from '../../lib/format'
import { formatDuration } from '../../lib/business'
import { assetUrl } from '../../lib/url'
import type { PublicProduct } from '../../types/business'
import { EnquiryForm } from '../../components/business/storefront/StorefrontForms'
import { ProductModal } from '../../components/business/storefront/StorefrontProducts'
import { cx } from '../kit/parts'
import { type BusinessTemplateProps, useBusinessView } from './shared'
import { FadeImg } from '../../components/ui/FadeImg'
import s from './BusinessSignature.module.scss'

const money = (paise: number | null, currency: string) => (paise == null ? null : formatMoney(paise, currency))

/**
 * Business · Business Signature — corporate storefront: cover + floating logo card, action bar, introduction,
 * service cards with prices, product grid, gallery, map with directions and an enquiry form.
 */
export default function BusinessSignature(props: BusinessTemplateProps) {
  const v = useBusinessView(props)
  const { b } = v
  const brand = /^#[0-9a-f]{6}$/i.test(b.brandColor) ? b.brandColor : '#1d4ed8'
  return (
    <div className={cx(s.page, props.compact && s.compact)} style={{ ['--brand' as string]: brand }}>
      <header className={s.cover} style={v.cover ? { backgroundImage: `url("${v.cover}")` } : undefined}>
        <div className={s.coverShade} aria-hidden />
      </header>
      <section className={s.identity}>
        <div className={s.logoCard}>{v.logo ? <img src={v.logo} alt={`${b.name} logo`} /> : <span>{b.name.slice(0, 2).toUpperCase()}</span>}</div>
        <div className={s.titleBlock}>
          <h1>
            {b.name} {b.isVerified && <BadgeCheck className={s.verified} aria-label="Verified business" />}
          </h1>
          <p className={s.meta}>
            {b.categoryName}
            {b.city && ` · ${b.city}`}
            {b.yearEstablished && ` · Since ${b.yearEstablished}`}
          </p>
          <div className={s.badges}>
            {v.open && <span className={cx(s.badge, v.open.isOpen && s.badgeGreen)}>{v.open.label}</span>}
            {b.rating.count > 0 && (
              <span className={s.badge}>
                <Star size={13} aria-hidden /> {b.rating.average.toFixed(1)} ({b.rating.count})
              </span>
            )}
          </div>
        </div>
      </section>

      <StorefrontBody v={v} preview={props.preview} compact={props.compact} />
    </div>
  )
}

export type View = ReturnType<typeof useBusinessView>

/** Contact buttons and all sections of a storefront. The brand colour comes from `--brand`. */
export function StorefrontBody({ v, preview, compact, noActions, first, children }: {
  v: View
  preview?: boolean
  compact?: boolean
  /** The design has its own contact buttons. */
  noActions?: boolean
  /** Sections before all others. */
  first?: ReactNode
  /** Sections before the map and the enquiry form. */
  children?: ReactNode
}) {
  const { b } = v
  const actions = [
    v.call && { key: 'call', label: 'Call', icon: <Phone />, href: v.call, onClick: () => v.track('CallClick') },
    v.whatsapp() && { key: 'wa', label: 'WhatsApp', icon: <MessageCircle />, href: v.whatsapp()!, external: true, onClick: () => v.track('WhatsAppClick') },
    v.email && { key: 'mail', label: 'Email', icon: <Mail />, href: v.email },
    v.directions && { key: 'dir', label: 'Directions', icon: <Navigation />, href: v.directions, external: true, onClick: () => v.track('DirectionsClick') },
    v.website && { key: 'web', label: 'Website', icon: <Globe />, href: v.website, external: true, onClick: () => v.track('WebsiteClick') },
  ].filter(Boolean) as { key: string; label: string; icon: ReactNode; href: string; external?: boolean; onClick?: () => void }[]

  return (
    <>
      {!noActions && actions.length > 0 && (
        <nav className={s.actionBar} aria-label="Contact the business">
          {actions.map((a) => (
            <a key={a.key} href={a.href} target={a.external ? '_blank' : undefined} rel={a.external ? 'noopener noreferrer' : undefined} onClick={a.onClick}>
              <span className={s.actionIcon}>{a.icon}</span>
              <span>{a.label}</span>
            </a>
          ))}
        </nav>
      )}

      <main className={s.main}>
        {first}
        {b.description && (
          <section className={s.section}>
            <h2 className={s.h2}>About {b.name}</h2>
            <p className={s.prose}>{b.description}</p>
          </section>
        )}

        {b.services.length > 0 && (
          <section className={s.section}>
            <h2 className={s.h2}>Services</h2>
            <div className={s.services}>
              {b.services.map((sv) => (
                <article key={sv.id} className={s.service}>
                  {assetUrl(sv.imageUrl) && <FadeImg src={assetUrl(sv.imageUrl)} alt="" loading="lazy" />}
                  <div className={s.serviceBody}>
                    <h3>{sv.name}</h3>
                    {sv.description && <p>{sv.description}</p>}
                    <div className={s.serviceFoot}>
                      <span className={s.price}>{money(sv.priceInPaise, sv.currency) ?? sv.priceNote ?? ''}</span>
                      {sv.durationMinutes ? <span className={s.duration}>{formatDuration(sv.durationMinutes)}</span> : null}
                    </div>
                    <button type="button" className={s.linkBtn} onClick={() => v.enquireAbout('service', sv.id, `Enquiry about ${sv.name}`)}>
                      Enquire <Send size={14} aria-hidden />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {b.featuredProducts.length > 0 && (
          <section className={s.section}>
            <h2 className={s.h2}>Products</h2>
            <div className={s.products}>
              {b.featuredProducts.map((p: PublicProduct) => (
                <button key={p.id} type="button" className={s.product} onClick={() => v.setOpenProduct(p)}>
                  {assetUrl(p.images[0]) ? <FadeImg src={assetUrl(p.images[0])} alt="" loading="lazy" /> : <span className={s.noImg} aria-hidden />}
                  <strong>{p.name}</strong>
                  <span className={s.price}>{money(p.discountPriceInPaise ?? p.priceInPaise, p.currency)}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {b.gallery.length > 0 && (
          <section className={s.section}>
            <h2 className={s.h2}>Gallery</h2>
            <div className={s.gallery}>
              {b.gallery.slice(0, 8).map((g, i) => (
                <figure key={i} className={i === 0 ? s.galleryWide : undefined}>
                  <FadeImg src={assetUrl(g.url)} alt={g.caption ?? ''} loading="lazy" />
                </figure>
              ))}
            </div>
          </section>
        )}

        {children}
        <section className={s.split}>
          <div className={s.location}>
            <h2 className={s.h2}>
              <MapPin aria-hidden /> Location
            </h2>
            {v.address && <p className={s.prose}>{v.address}</p>}
            {v.map && !compact && <iframe src={v.map} title={`${b.name} location`} loading="lazy" className={s.map} referrerPolicy="no-referrer-when-downgrade" />}
            {v.directions && (
              <a className={s.primaryBtn} href={v.directions} target="_blank" rel="noopener noreferrer" onClick={() => v.track('DirectionsClick')}>
                <Navigation size={16} aria-hidden /> Get directions
              </a>
            )}
          </div>
          <section ref={v.enquiryRef} className={s.enquiry}>
            <h2 className={s.h2}>Send an enquiry</h2>
            <EnquiryForm slug={b.slug} businessName={b.name} options={v.enquiryOptions} preset={v.enquiryPreset} disabled={preview} />
          </section>
        </section>
      </main>
      <ProductModal product={v.openProduct} onClose={() => v.setOpenProduct(null)} onEnquire={(p) => v.enquireAbout('product', p.id, `Enquiry about ${p.name}`)} />
    </>
  )
}
