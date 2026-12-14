import { useState } from 'react'
import { RotateCw } from 'lucide-react'
import type { TemplateProps } from '../types'
import { useProfileView } from '../kit/useProfileView'
import { ActionIcon, Portrait, SocialIcons, cx, useQrDataUrl } from '../kit/parts'
import s from './ContactCard.module.scss'

/**
 * Free · Personal Contact Card — a real business card with a front (identity) and back (contact + QR) that flips,
 * followed by a tidy list of one-tap actions.
 */
export default function ContactCard(props: TemplateProps) {
  const v = useProfileView(props)
  const [flipped, setFlipped] = useState(false)
  const qr = useQrDataUrl(v.permanentUrl, '#1f2a44')
  return (
    <div className={cx(s.page, props.compact && s.compact)} style={v.style}>
      <main className={s.wrap}>
        <div className={s.scene}>
          <div className={cx(s.card, flipped && s.flipped)}>
            <section className={s.front} aria-hidden={flipped}>
              <span className={s.wave} aria-hidden />
              <div className={s.frontTop}>
                <Portrait v={v} className={s.photo} />
                <span className={s.mono} aria-hidden>
                  {v.initials}
                </span>
              </div>
              <div>
                <h1 className={s.name}>{v.fullName}</h1>
                <p className={s.title}>{v.designation}</p>
                {v.company && <p className={s.company}>{v.company}</p>}
              </div>
            </section>
            <section className={s.back} aria-hidden={!flipped}>
              <div className={s.backInfo}>
                {v.mode.contact.phone && <p>{v.mode.contact.phone}</p>}
                {v.mode.contact.email && <p>{v.mode.contact.email}</p>}
                {v.mode.contact.location && <p>{v.mode.contact.location}</p>}
                {v.data.profileUrlLabel && <p className={s.url}>{v.data.profileUrlLabel}</p>}
              </div>
              {v.show('qr') && qr && <img src={qr} alt="QR code for this profile" className={s.qr} />}
            </section>
          </div>
        </div>
        {!props.compact && (
          <button type="button" className={s.flip} onClick={() => setFlipped((f) => !f)}>
            <RotateCw size={15} aria-hidden /> {flipped ? 'Front view' : 'Back view'}
          </button>
        )}

        {v.show('about') && v.data.summary && <p className={s.bio}>{v.data.summary}</p>}

        {v.quickActions.length > 0 && (
          <ul className={s.list}>
            {v.quickActions.map((a) => (
              <li key={a.key}>
                <a href={a.href} data-action={a.key} target={a.external ? '_blank' : undefined} rel={a.external ? 'noopener noreferrer' : undefined}>
                  <span className={s.ic}>
                    <ActionIcon kind={a.key} />
                  </span>
                  <span>
                    <strong>{a.label}</strong>
                    <small>{detailFor(a.key, v.mode.contact)}</small>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}
        <SocialIcons v={v} className={s.social} itemClassName={s.socialItem} />
        {props.actions && <div className={s.actions}>{props.actions}</div>}
      </main>
    </div>
  )
}

function detailFor(key: string, c: { email: string | null; phone: string | null; location: string | null; website: string | null }) {
  if (key === 'call' || key === 'whatsapp') return c.phone ?? ''
  if (key === 'email') return c.email ?? ''
  if (key === 'map') return c.location ?? ''
  return c.website?.replace(/^https?:\/\//, '') ?? ''
}
