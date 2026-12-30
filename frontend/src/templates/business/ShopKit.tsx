import type { ReactNode } from 'react'
import { Clock, Globe, Mail, MessageCircle, Navigation, Phone, Star } from 'lucide-react'
import { FadeImg } from '../../components/ui/FadeImg'
import { DAYS, nowInZone } from '../../lib/business'
import { formatMoney, initials } from '../../lib/format'
import { assetUrl, safeUrl } from '../../lib/url'
import type { PublicBusiness, PublicProduct } from '../../types/business'
import { cx } from '../kit/parts'
import { StorefrontBody } from './BusinessSignature'
import type { useBusinessView } from './shared'
import s from './ShopKit.module.scss'

export type ShopView = ReturnType<typeof useBusinessView>

const DEFAULT_BRAND = '#6b3fa0'

/** The owner's own colour. Without one (the standard violet) a design keeps the colours it was made with. */
export function brandOf(b: PublicBusiness, own: string): string {
  return /^#[0-9a-f]{6}$/i.test(b.brandColor) && b.brandColor.toLowerCase() !== DEFAULT_BRAND ? b.brandColor : own
}

/** The business's own pictures, best ones first. */
export function shopPhotos(b: PublicBusiness): string[] {
  const all = [b.coverUrl, ...b.gallery.map((g) => g.url), ...b.featuredProducts.map((p) => p.images[0]), ...b.services.map((x) => x.imageUrl)]
  return [...new Set(all.map((url) => assetUrl(url)).filter((url): url is string => !!url))]
}

export interface ShopItem {
  id: string
  kind: 'product' | 'service'
  name: string
  text: string | null
  price: string | null
  /** In the smallest unit of the currency, to add up. */
  amount: number | null
  currency: string
  image: string | null
  group: string | null
  product?: PublicProduct
}

/** Products and services as one list with ready-made prices. */
export function shopItems(b: PublicBusiness, first: 'product' | 'service' = 'product'): ShopItem[] {
  const products = b.featuredProducts.map((p): ShopItem => {
    const amount = p.discountPriceInPaise ?? p.priceInPaise
    return {
      id: p.id, kind: 'product', name: p.name, text: p.description, amount, currency: p.currency, group: p.categoryName, product: p,
      price: amount == null ? null : formatMoney(amount, p.currency), image: assetUrl(p.images[0]) ?? null,
    }
  })
  const services = b.services.map((x): ShopItem => ({
    id: x.id, kind: 'service', name: x.name, text: x.description, amount: x.priceInPaise, currency: x.currency, group: null,
    price: x.priceInPaise ? formatMoney(x.priceInPaise, x.currency) : (x.priceNote ?? (x.priceInPaise === 0 ? 'Free' : null)), image: assetUrl(x.imageUrl) ?? null,
  }))
  return first === 'product' ? [...products, ...services] : [...services, ...products]
}

export const placeLine = (b: PublicBusiness) => [b.subcategoryName ?? b.categoryName, b.city].filter(Boolean).join(', ')

/** Opening hours of one date (yyyy-MM-dd), holidays first. `null`: closed. */
export function hoursOn(b: PublicBusiness, date: string): { opens: string; closes: string } | null {
  const special = b.upcomingSpecialHours.find((x) => x.date === date)
  const day = new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'UTC' })
  const h = special ?? b.workingHours.find((x) => x.day === day)
  return h && !h.isClosed && h.opens && h.closes ? { opens: h.opens, closes: h.closes } : null
}

/** Today and the days after it where the business is. */
export function nextDays(b: PublicBusiness, count: number): string[] {
  const start = new Date(`${nowInZone(b.timeZone).date}T00:00:00Z`).getTime()
  return Array.from({ length: count }, (_, i) => new Date(start + i * 86_400_000).toISOString().slice(0, 10))
}

/** A picture of the business, or its initials on its colour. */
export function ShopPhoto({ src, name, className }: { src: string | null | undefined; name: string; className?: string }) {
  return src ? (
    <FadeImg src={src} alt="" className={className} loading="eager" decoding="async" />
  ) : (
    <span className={cx(s.noPhoto, className)} aria-hidden>
      {initials(name)}
    </span>
  )
}

/** Call, WhatsApp, directions … with the visits counted as everywhere else. */
export function ShopActions({ v, className, itemClassName, showLabels = true, iconSize = 20, max = 5 }: {
  v: ShopView
  className?: string
  itemClassName?: string
  showLabels?: boolean
  iconSize?: number
  max?: number
}) {
  const icon = { size: iconSize, 'aria-hidden': true as const }
  const whatsapp = v.whatsapp()
  const all: { label: string; node: ReactNode; href: string; external?: boolean; onClick?: () => void }[] = []
  if (v.call) all.push({ label: 'Call', node: <Phone {...icon} />, href: v.call, onClick: () => v.track('CallClick') })
  if (whatsapp) all.push({ label: 'WhatsApp', node: <MessageCircle {...icon} />, href: whatsapp, external: true, onClick: () => v.track('WhatsAppClick') })
  if (v.directions) all.push({ label: 'Directions', node: <Navigation {...icon} />, href: v.directions, external: true, onClick: () => v.track('DirectionsClick') })
  if (v.email) all.push({ label: 'Email', node: <Mail {...icon} />, href: v.email })
  if (v.website) all.push({ label: 'Website', node: <Globe {...icon} />, href: v.website, external: true, onClick: () => v.track('WebsiteClick') })
  if (!all.length) return null
  return (
    <nav className={className} aria-label="Contact the business">
      {all.slice(0, max).map((a) => (
        <a
          key={a.label}
          href={a.href}
          className={itemClassName}
          onClick={a.onClick}
          aria-label={showLabels ? undefined : a.label}
          {...(a.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {a.node}
          {showLabels && <span>{a.label}</span>}
        </a>
      ))}
    </nav>
  )
}

/** The main button: opens WhatsApp with a ready message; without WhatsApp it goes to the enquiry form. */
export function ShopCta({ v, message, className, children }: { v: ShopView; message: string; className?: string; children: ReactNode }) {
  const href = v.whatsapp(`Hi ${v.b.name}! ${message}`)
  if (href)
    return (
      <a href={href} className={className} target="_blank" rel="noopener noreferrer" onClick={() => v.track('WhatsAppClick')}>
        {children}
      </a>
    )
  return (
    <button type="button" className={className} onClick={() => v.enquireAbout('general', '', message.slice(0, 120))}>
      {children}
    </button>
  )
}

/** Open or closed right now, and the rating when there are reviews. */
export function ShopState({ v, className, rating = true }: { v: ShopView; className?: string; rating?: boolean }) {
  const { b, open } = v
  const stars = rating && b.rating.count > 0
  if (!open && !stars) return null
  return (
    <p className={cx(s.state, className)}>
      {open && (
        <span data-open={open.isOpen || undefined}>
          <i aria-hidden /> {open.label}
        </span>
      )}
      {stars && (
        <span>
          <Star size={14} aria-hidden /> {b.rating.average.toFixed(1)} ({b.rating.count})
        </span>
      )}
    </p>
  )
}

/** Everything below the opening of a premium shop design. Its colours come from the `--b-…` properties. */
export function ShopBody({ v, preview, compact }: { v: ShopView; preview?: boolean; compact?: boolean }) {
  const { b } = v
  const today = nowInZone(b.timeZone).day
  const links = b.socialLinks.map((l) => ({ label: l.label || l.platform, href: safeUrl(l.url) })).filter((l) => l.href)
  return (
    <StorefrontBody
      v={v}
      preview={preview}
      compact={compact}
      noActions
      first={
        b.offers.length > 0 && (
          <section className={s.section}>
            <h2>Offers</h2>
            <div className={s.offers}>
              {b.offers.map((o) => (
                <article key={o.id} style={assetUrl(o.bannerUrl) ? { color: '#fff', backgroundImage: `linear-gradient(90deg, rgba(10, 8, 6, 0.84), rgba(10, 8, 6, 0.55)), url("${assetUrl(o.bannerUrl)}")` } : undefined}>
                  {(o.discountPercent || o.discountAmountInPaise) && (
                    <b>{o.discountPercent ? `${o.discountPercent}% off` : `${formatMoney(o.discountAmountInPaise!, 'INR')} off`}</b>
                  )}
                  <h3>{o.title}</h3>
                  {o.description && <p>{o.description}</p>}
                  {o.endDate && <small>Until {new Date(o.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}</small>}
                </article>
              ))}
            </div>
          </section>
        )
      }
    >
      {b.reviews.length > 0 && (
        <section className={s.section}>
          <h2>What customers say</h2>
          <div className={s.reviews}>
            {b.reviews.slice(0, 6).map((r, i) => (
              <blockquote key={i}>
                <span aria-label={`${r.rating} of 5 stars`}>
                  {Array.from({ length: r.rating }, (_, n) => (
                    <Star key={n} size={15} aria-hidden />
                  ))}
                </span>
                {r.comment && <p>{r.comment}</p>}
                <cite>{r.customerName}</cite>
              </blockquote>
            ))}
          </div>
        </section>
      )}
      {(b.workingHours.length > 0 || links.length > 0) && (
        <section className={s.section}>
          {b.workingHours.length > 0 && (
            <>
              <h2>
                <Clock size={20} aria-hidden /> Opening hours
              </h2>
              <ul className={s.hours}>
                {DAYS.map((day) => {
                  const h = b.workingHours.find((x) => x.day === day)
                  return (
                    <li key={day} data-today={day === today || undefined}>
                      <span>{day}</span>
                      <span>{h && !h.isClosed && h.opens ? `${h.opens} – ${h.closes}` : 'Closed'}</span>
                    </li>
                  )
                })}
              </ul>
            </>
          )}
          {links.length > 0 && (
            <p className={s.links}>
              {links.map((l) => (
                <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
                  {l.label}
                </a>
              ))}
            </p>
          )}
        </section>
      )}
    </StorefrontBody>
  )
}
