import { Briefcase, GraduationCap, MapPin } from 'lucide-react'
import type { TemplateProps } from '../types'
import { useProfileView } from '../kit/useProfileView'
import { ActionIcon, Portrait, SocialIcons, cx } from '../kit/parts'
import s from './ProfessionalProfile.module.scss'

/** Free · Professional Profile — navy header band, 2×2 contact tiles, experience timeline and a sidebar on desktop. */
export default function ProfessionalProfile(props: TemplateProps) {
  const v = useProfileView(props)
  const { data } = v
  return (
    <div className={cx(s.page, props.compact && s.compact)} style={v.style}>
      <header className={s.band} style={v.cover ? { backgroundImage: `linear-gradient(180deg, rgba(15,30,61,.55), rgba(15,30,61,.92)), url("${v.cover}")` } : undefined}>
        <div className={s.bandInner}>
          <Portrait v={v} className={s.photo} />
          <div className={s.identity}>
            <h1>{v.fullName}</h1>
            <p className={s.title}>{v.designation}</p>
            {v.company && (
              <p className={s.meta}>
                <Briefcase size={14} aria-hidden /> {v.company}
              </p>
            )}
            {v.mode.contact.location && (
              <p className={s.meta}>
                <MapPin size={14} aria-hidden /> {v.mode.contact.location}
              </p>
            )}
          </div>
        </div>
      </header>

      <div className={s.body}>
        <aside className={s.side}>
          {v.quickActions.length > 0 && (
            <nav className={s.tiles} aria-label="Contact">
              {v.quickActions.slice(0, 4).map((a) => (
                <a key={a.key} href={a.href} className={s.tile} data-action={a.key} target={a.external ? '_blank' : undefined} rel={a.external ? 'noopener noreferrer' : undefined}>
                  <ActionIcon kind={a.key} size={20} />
                  <span>{a.label}</span>
                </a>
              ))}
            </nav>
          )}
          {props.actions && <div className={s.actions}>{props.actions}</div>}
          <SocialIcons v={v} className={s.social} itemClassName={s.socialItem} />
          {v.show('skills') && data.skillCount > 0 && (
            <section className={s.card}>
              <h2>Skills</h2>
              {data.skillGroups.map((g) => (
                <div key={g.name} className={s.skillGroup}>
                  <h3>{g.name}</h3>
                  <div className={s.chips}>
                    {g.items.map((i) => (
                      <span key={i.name}>{i.name}</span>
                    ))}
                  </div>
                </div>
              ))}
            </section>
          )}
        </aside>

        <main className={s.main}>
          {v.show('about') && data.summary && (
            <section className={s.card}>
              <h2>About</h2>
              <p className={s.prose}>{data.summary}</p>
            </section>
          )}
          {v.show('experience') && data.experiences.length > 0 && (
            <section className={s.card}>
              <h2>Experience</h2>
              <ol className={s.timeline}>
                {data.experiences.map((w, i) => (
                  <li key={i}>
                    <span className={s.dot} aria-hidden />
                    <div>
                      <h3>{w.title}</h3>
                      <p className={s.company}>
                        {w.company}
                        {w.dateRange && <span> · {w.dateRange}</span>}
                      </p>
                      {w.description && <p className={s.prose}>{w.description}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}
          {v.show('education') && data.educations.length > 0 && (
            <section className={s.card}>
              <h2>Education</h2>
              {data.educations.map((e, i) => (
                <div key={i} className={s.edu}>
                  <GraduationCap size={18} aria-hidden />
                  <div>
                    <strong>{e.degree}</strong>
                    <p className={s.company}>
                      {e.institution}
                      {e.years && <span> · {e.years}</span>}
                    </p>
                  </div>
                </div>
              ))}
            </section>
          )}
          {v.show('certifications') && data.certifications.length > 0 && (
            <section className={s.card}>
              <h2>Certifications</h2>
              <ul className={s.list}>
                {data.certifications.map((c, i) => (
                  <li key={i}>
                    <strong>{c.name}</strong>
                    {c.issuer && <span> — {c.issuer}</span>}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </main>
      </div>
    </div>
  )
}
