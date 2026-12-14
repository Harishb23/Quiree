import { Building2 } from 'lucide-react'
import type { TemplateProps } from '../types'
import { useProfileView } from '../kit/useProfileView'
import { ActionIcon, Portrait, SocialIcons, cx } from '../kit/parts'
import s from './BasicBusiness.module.scss'

/** Free · Basic Business — business first: introduction, numbered services, owner as contact person, sticky action bar. */
export default function BasicBusiness(props: TemplateProps) {
  const v = useProfileView(props)
  const { data, mode } = v
  const business = mode.businessName ?? v.company ?? v.fullName
  const about = data.businessDescription ?? data.summary
  const primary = v.quickActions.filter((a) => a.key === 'call' || a.key === 'whatsapp')
  return (
    <div className={cx(s.page, props.compact && s.compact)} style={v.style}>
      <header className={s.hero} style={v.cover ? { backgroundImage: `linear-gradient(0deg, rgba(4,47,46,.85), rgba(4,47,46,.35)), url("${v.cover}")` } : undefined}>
        <span className={s.logo} aria-hidden>
          <Building2 size={26} />
        </span>
        <h1>{business}</h1>
        {mode.industry && <p className={s.industry}>{mode.industry}</p>}
        {v.mode.contact.location && <p className={s.where}>{v.mode.contact.location}</p>}
      </header>

      <main className={s.main}>
        {v.show('about') && about && (
          <section className={s.block}>
            <h2>About us</h2>
            <p className={s.prose}>{about}</p>
          </section>
        )}

        {v.show('services') && data.services.length > 0 && (
          <section className={s.block}>
            <h2>What we offer</h2>
            <ol className={s.services}>
              {data.services.map((sv, i) => (
                <li key={i}>
                  <span className={s.num}>{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <h3>{sv.name}</h3>
                    {sv.description && <p>{sv.description}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}

        <section className={s.person}>
          <Portrait v={v} className={s.photo} />
          <div>
            <p className={s.label}>Your contact</p>
            <strong>{v.fullName}</strong>
            <p className={s.small}>{v.designation}</p>
          </div>
        </section>

        {v.quickActions.length > 0 && (
          <section className={s.block}>
            <h2>Get in touch</h2>
            <ul className={s.contactList}>
              {v.quickActions.map((a) => (
                <li key={a.key}>
                  <a href={a.href} data-action={a.key} target={a.external ? '_blank' : undefined} rel={a.external ? 'noopener noreferrer' : undefined}>
                    <ActionIcon kind={a.key} />
                    <span>{a.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
        <SocialIcons v={v} className={s.social} itemClassName={s.socialItem} />
        {props.actions && <div className={s.actions}>{props.actions}</div>}
      </main>

      {primary.length > 0 && !props.compact && (
        <nav className={s.dock} aria-label="Quick contact">
          {primary.map((a) => (
            <a key={a.key} href={a.href} data-action={a.key} className={a.key === 'whatsapp' ? s.dockWa : undefined} target={a.external ? '_blank' : undefined} rel={a.external ? 'noopener noreferrer' : undefined}>
              <ActionIcon kind={a.key} /> {a.label}
            </a>
          ))}
        </nav>
      )}
    </div>
  )
}
