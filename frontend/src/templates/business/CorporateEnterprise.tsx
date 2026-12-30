import type { ReactNode } from 'react'
import { BadgeCheck, Building, CalendarDays, Globe, Layers, Mail, MapPin, MessageCircle, Phone, Star, Users } from 'lucide-react'
import { assetUrl, displayUrl } from '../../lib/url'
import { EnquiryForm } from '../../components/business/storefront/StorefrontForms'
import { cx } from '../kit/parts'
import { type BusinessTemplateProps, useBusinessView } from './shared'
import { FadeImg } from '../../components/ui/FadeImg'
import s from './CorporateEnterprise.module.scss'

/**
 * Business · Corporate Enterprise — organisation page: identity band, key facts, company story,
 * departments (from services), a contact directory, offices with map, workplace gallery and a contact form.
 */
export default function CorporateEnterprise(props: BusinessTemplateProps) {
  const v = useBusinessView(props)
  const { b } = v
  const brand = /^#[0-9a-f]{6}$/i.test(b.brandColor) ? b.brandColor : '#0b3b75'
  const facts = [
    b.yearEstablished && { icon: <CalendarDays />, label: 'Established', value: String(b.yearEstablished) },
    b.city && { icon: <MapPin />, label: 'Headquarters', value: [b.city, b.country].filter(Boolean).join(', ') },
    { icon: <Building />, label: 'Industry', value: b.subcategoryName ?? b.categoryName },
    b.services.length > 0 && { icon: <Layers />, label: 'Departments', value: String(b.services.length) },
    b.rating.count > 0 && { icon: <Star />, label: 'Client rating', value: `${b.rating.average.toFixed(1)} / 5` },
  ].filter(Boolean) as { icon: ReactNode; label: string; value: string }[]

  const directory = [
    v.call && { icon: <Phone />, label: 'Main line', value: b.phone!, href: v.call, onClick: () => v.track('CallClick') },
    v.email && { icon: <Mail />, label: 'General enquiries', value: b.email!, href: v.email },
    v.whatsapp() && { icon: <MessageCircle />, label: 'WhatsApp desk', value: b.whatsApp!, href: v.whatsapp()!, external: true, onClick: () => v.track('WhatsAppClick') },
    v.website && { icon: <Globe />, label: 'Website', value: displayUrl(v.website), href: v.website, external: true, onClick: () => v.track('WebsiteClick') },
  ].filter(Boolean) as { icon: ReactNode; label: string; value: string; href: string; external?: boolean; onClick?: () => void }[]

  return (
    <div className={cx(s.page, props.compact && s.compact)} style={{ ['--brand' as string]: brand }}>
      <header className={s.band}>
        <div className={s.bandInner}>
          <div className={s.logo}>{v.logo ? <img src={v.logo} alt={`${b.name} logo`} /> : <Building aria-hidden />}</div>
          <div>
            <p className={s.kicker}>{b.categoryName}</p>
            <h1>
              {b.name} {b.isVerified && <BadgeCheck className={s.verified} aria-label="Verified organisation" />}
            </h1>
          </div>
        </div>
        {v.cover && <FadeImg src={v.cover} alt="" className={s.bandImg} />}
      </header>

      <div className={s.facts}>
        {facts.map((f) => (
          <div key={f.label} className={s.fact}>
            <span className={s.factIcon}>{f.icon}</span>
            <span className={s.factLabel}>{f.label}</span>
            <strong>{f.value}</strong>
          </div>
        ))}
      </div>

      <main className={s.main}>
        {b.description && (
          <section className={s.section}>
            <h2 className={s.h2}>Who we are</h2>
            <p className={s.prose}>{b.description}</p>
          </section>
        )}

        {b.services.length > 0 && (
          <section className={s.section}>
            <h2 className={s.h2}>
              <Users aria-hidden /> Departments &amp; capabilities
            </h2>
            <div className={s.departments}>
              {b.services.map((d, i) => (
                <article key={d.id} className={s.department}>
                  <span className={s.deptNo}>{String(i + 1).padStart(2, '0')}</span>
                  <h3>{d.name}</h3>
                  {d.description && <p>{d.description}</p>}
                  <button type="button" onClick={() => v.enquireAbout('service', d.id, `Enquiry for ${d.name}`)}>
                    Contact this team →
                  </button>
                </article>
              ))}
            </div>
          </section>
        )}

        {directory.length > 0 && (
          <section className={s.section}>
            <h2 className={s.h2}>Contact directory</h2>
            <ul className={s.directory}>
              {directory.map((d) => (
                <li key={d.label}>
                  <a href={d.href} target={d.external ? '_blank' : undefined} rel={d.external ? 'noopener noreferrer' : undefined} onClick={d.onClick}>
                    <span className={s.dirIcon}>{d.icon}</span>
                    <span>
                      <small>{d.label}</small>
                      <strong>{d.value}</strong>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        {(v.address || v.map) && (
          <section className={s.section}>
            <h2 className={s.h2}>Offices</h2>
            <div className={s.office}>
              <div>
                <p className={s.officeName}>Head office</p>
                {v.address && <p className={s.prose}>{v.address}</p>}
                {v.directions && (
                  <a href={v.directions} target="_blank" rel="noopener noreferrer" className={s.btn} onClick={() => v.track('DirectionsClick')}>
                    Directions
                  </a>
                )}
              </div>
              {v.map && !props.compact && <iframe src={v.map} title={`${b.name} office location`} loading="lazy" className={s.map} referrerPolicy="no-referrer-when-downgrade" />}
            </div>
          </section>
        )}

        {b.gallery.length > 0 && (
          <section className={s.section}>
            <h2 className={s.h2}>Inside {b.name}</h2>
            <div className={s.gallery}>
              {b.gallery.slice(0, 6).map((g, i) => (
                <figure key={i}>
                  <FadeImg src={assetUrl(g.url)} alt={g.caption ?? ''} loading="lazy" />
                  {g.caption && <figcaption>{g.caption}</figcaption>}
                </figure>
              ))}
            </div>
          </section>
        )}

        <section ref={v.enquiryRef} className={cx(s.section, s.contactCard)}>
          <h2 className={s.h2}>Get in touch with {b.name}</h2>
          <EnquiryForm slug={b.slug} businessName={b.name} options={v.enquiryOptions} preset={v.enquiryPreset} disabled={props.preview} />
        </section>
      </main>
      <footer className={s.footer}>
        © {new Date().getFullYear()} {b.name}
      </footer>
    </div>
  )
}
