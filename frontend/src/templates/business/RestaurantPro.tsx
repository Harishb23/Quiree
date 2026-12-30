import { useEffect, useMemo, useState } from 'react'
import { BadgePercent, CalendarCheck, Clock, MapPin, MessageCircle, Phone, UtensilsCrossed, X } from 'lucide-react'
import { publicBusinessApi } from '../../api/businessApi'
import { BrandIcon } from '../../components/ui/BrandIcon'
import { FadeImg } from '../../components/ui/FadeImg'
import { DAYS } from '../../lib/business'
import { formatMoney } from '../../lib/format'
import { assetUrl, safeUrl } from '../../lib/url'
import type { PublicOffer, PublicProduct } from '../../types/business'
import { EnquiryForm } from '../../components/business/storefront/StorefrontForms'
import { ProductModal } from '../../components/business/storefront/StorefrontProducts'
import { cx } from '../kit/parts'
import { type BusinessTemplateProps, useBusinessView } from './shared'
import s from './RestaurantPro.module.scss'

function price(p: PublicProduct) {
  if (p.priceInPaise == null) return null
  const now = p.discountPriceInPaise ?? p.priceInPaise
  return { now: formatMoney(now, p.currency), was: p.discountPriceInPaise != null ? formatMoney(p.priceInPaise, p.currency) : null }
}

/**
 * Business · Restaurant Pro — full-screen food cover with the brand at its centre, sticky menu categories,
 * offer banners that open as a poster, priced menu cards with WhatsApp ordering, gallery, hours and map.
 */
export default function RestaurantPro(props: BusinessTemplateProps) {
  const v = useBusinessView(props)
  const { b } = v
  const [category, setCategory] = useState<string>('featured')
  const [items, setItems] = useState<PublicProduct[]>(b.featuredProducts)
  const [loading, setLoading] = useState(false)
  const [offer, setOffer] = useState<PublicOffer | null>(null)
  const instagram = b.socialLinks.find((l) => /instagram/i.test(l.platform))

  // Menu: featured items first; each category loads its full list on demand (lazy, paginated by the API).
  useEffect(() => {
    if (category === 'featured' || props.preview || props.compact) {
      setItems(b.featuredProducts)
      return
    }
    let cancelled = false
    setLoading(true)
    publicBusinessApi
      .products(b.slug, { categoryId: category, pageSize: 48, available: true })
      .then((r) => !cancelled && setItems(r.items))
      .catch(() => !cancelled && setItems([]))
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [category, b.slug, b.featuredProducts, props.preview, props.compact])

  const hours = useMemo(() => DAYS.map((d) => ({ day: d, h: b.workingHours.find((w) => w.day === d) })), [b.workingHours])
  const order = (p: PublicProduct) => v.whatsapp(`Hi ${b.name}! I'd like to order: ${p.name}`)

  return (
    <div className={cx(s.page, props.compact && s.compact)}>
      <header className={s.hero}>
        <div className={s.heroImg} style={v.cover ? { backgroundImage: `url("${v.cover}")` } : undefined} aria-hidden />
        <div className={s.heroShade} aria-hidden />
        <div className={s.heroInner}>
          {v.logo ? <img src={v.logo} alt={`${b.name} logo`} className={s.logo} /> : <UtensilsCrossed className={s.logoIcon} aria-hidden />}
          <h1 className={s.brand}>{b.name}</h1>
          <p className={s.kind}>{b.subcategoryName ?? b.categoryName}</p>
          {v.open && <p className={cx(s.open, v.open.isOpen && s.isOpen)}>{v.open.label}</p>}
          <a href="#menu" className={s.menuBtn}>
            View Menu
          </a>
          <div className={s.heroIcons}>
            {v.call && (
              <a href={v.call} aria-label="Call" onClick={() => v.track('CallClick')}>
                <Phone />
              </a>
            )}
            {v.whatsapp() && (
              <a href={v.whatsapp()!} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" onClick={() => v.track('WhatsAppClick')}>
                <MessageCircle />
              </a>
            )}
            {instagram && safeUrl(instagram.url) && (
              <a href={safeUrl(instagram.url)} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                <BrandIcon platform="Instagram" size={20} />
              </a>
            )}
            {v.directions && (
              <a href={v.directions} target="_blank" rel="noopener noreferrer" aria-label="Directions" onClick={() => v.track('DirectionsClick')}>
                <MapPin />
              </a>
            )}
          </div>
        </div>
      </header>

      <main className={s.main}>
        {b.offers.length > 0 && (
          <section className={s.offers} aria-label="Special offers">
            {b.offers.map((o) => (
              <button key={o.id} type="button" className={s.offer} onClick={() => setOffer(o)} style={assetUrl(o.bannerUrl) ? { backgroundImage: `linear-gradient(90deg, rgba(10,8,6,.85), rgba(10,8,6,.2)), url("${assetUrl(o.bannerUrl)}")` } : undefined}>
                <span className={s.offerTag}>
                  <BadgePercent size={14} aria-hidden /> {o.discountPercent ? `${o.discountPercent}% off` : 'Special'}
                </span>
                <strong>{o.title}</strong>
                {o.endDate && <small>Until {new Date(o.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</small>}
              </button>
            ))}
          </section>
        )}

        <section id="menu" className={s.menu}>
          <h2 className={s.h2}>Our Menu</h2>
          <div className={s.tabs} role="tablist" aria-label="Menu categories">
            <button type="button" role="tab" aria-selected={category === 'featured'} className={cx(s.tab, category === 'featured' && s.tabOn)} onClick={() => setCategory('featured')}>
              Recommended
            </button>
            {b.productCategories.map((c) => (
              <button key={c.id} type="button" role="tab" aria-selected={category === c.id} className={cx(s.tab, category === c.id && s.tabOn)} onClick={() => setCategory(c.id)}>
                {c.name}
              </button>
            ))}
          </div>

          {loading ? (
            <div className={s.items}>
              {[0, 1, 2].map((i) => (
                <div key={i} className={cx(s.item, s.skeleton)} />
              ))}
            </div>
          ) : items.length === 0 ? (
            <p className={s.empty}>Dishes for this category will appear here soon.</p>
          ) : (
            <ul className={s.items}>
              {items.map((p) => {
                const pr = price(p)
                const img = assetUrl(p.images[0])
                const wa = order(p)
                return (
                  <li key={p.id} className={s.item}>
                    <button type="button" className={s.itemMain} onClick={() => v.setOpenProduct(p)}>
                      {img ? <FadeImg src={img} alt="" loading="lazy" className={s.itemImg} /> : <span className={s.itemImg} aria-hidden><UtensilsCrossed /></span>}
                      <span className={s.itemText}>
                        <strong>{p.name}</strong>
                        {p.description && <span className={s.itemDesc}>{p.description}</span>}
                        {pr && (
                          <span className={s.price}>
                            {pr.now} {pr.was && <s>{pr.was}</s>}
                          </span>
                        )}
                      </span>
                    </button>
                    {wa && (
                      <a href={wa} target="_blank" rel="noopener noreferrer" className={s.orderBtn} onClick={() => v.track('WhatsAppClick')} aria-label={`Order ${p.name} on WhatsApp`}>
                        <MessageCircle size={16} aria-hidden /> Order
                      </a>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        {b.gallery.length > 0 && (
          <section className={s.section}>
            <h2 className={s.h2}>From our kitchen</h2>
            <div className={s.gallery}>
              {b.gallery.slice(0, 9).map((g, i) => (
                <FadeImg key={i} src={assetUrl(g.url)} alt={g.caption ?? ''} loading="lazy" />
              ))}
            </div>
          </section>
        )}

        <section className={s.visit}>
          <div className={s.card}>
            <h2 className={s.h3}>
              <Clock size={18} aria-hidden /> Opening hours
            </h2>
            <ul className={s.hours}>
              {hours.map(({ day, h }) => (
                <li key={day}>
                  <span>{day.slice(0, 3)}</span>
                  <span>{!h || h.isClosed ? 'Closed' : `${h.opens} – ${h.closes}`}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className={s.card}>
            <h2 className={s.h3}>
              <MapPin size={18} aria-hidden /> Find us
            </h2>
            {v.address && <p className={s.address}>{v.address}</p>}
            {v.map && !props.compact && <iframe className={s.map} src={v.map} title={`${b.name} on the map`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />}
            {v.directions && (
              <a href={v.directions} target="_blank" rel="noopener noreferrer" className={s.ghost} onClick={() => v.track('DirectionsClick')}>
                Get directions
              </a>
            )}
          </div>
        </section>

        <section ref={v.enquiryRef} className={s.section} id="reserve">
          <h2 className={s.h2}>Reserve a table</h2>
          <p className={s.lead}>Tell us the date, time and number of guests — we’ll confirm on call or WhatsApp.</p>
          <div className={s.formCard}>
            <EnquiryForm slug={b.slug} businessName={b.name} options={v.enquiryOptions} preset={v.enquiryPreset} disabled={props.preview} />
          </div>
        </section>
      </main>

      {!props.compact && (
        <nav className={s.dock} aria-label="Quick actions">
          <a href="#reserve" onClick={(e) => { e.preventDefault(); v.enquireAbout('general', '', 'Table reservation') }}>
            <CalendarCheck size={18} aria-hidden /> Reserve
          </a>
          {v.whatsapp() && (
            <a href={v.whatsapp(`Hi ${b.name}! I'd like to place an order.`)!} target="_blank" rel="noopener noreferrer" className={s.dockWa} onClick={() => v.track('WhatsAppClick')}>
              <MessageCircle size={18} aria-hidden /> Order on WhatsApp
            </a>
          )}
        </nav>
      )}

      {offer && (
        <div className={s.poster} role="dialog" aria-modal="true" aria-label={offer.title} onClick={() => setOffer(null)}>
          <div className={s.posterCard} onClick={(e) => e.stopPropagation()}>
            <button type="button" className={s.close} onClick={() => setOffer(null)} aria-label="Close">
              <X />
            </button>
            {assetUrl(offer.bannerUrl) && <FadeImg src={assetUrl(offer.bannerUrl)} alt="" />}
            <div className={s.posterBody}>
              <span className={s.offerTag}>{offer.discountPercent ? `${offer.discountPercent}% off` : 'Special offer'}</span>
              <h3>{offer.title}</h3>
              {offer.description && <p>{offer.description}</p>}
              <button type="button" className={s.menuBtn} onClick={() => { setOffer(null); v.enquireAbout('general', '', `Offer: ${offer.title}`) }}>
                Book this offer
              </button>
            </div>
          </div>
        </div>
      )}

      <ProductModal product={v.openProduct} onClose={() => v.setOpenProduct(null)} onEnquire={(p) => v.enquireAbout('product', p.id, `Enquiry about ${p.name}`)} />
    </div>
  )
}
