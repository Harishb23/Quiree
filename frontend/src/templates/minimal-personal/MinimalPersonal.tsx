import type { TemplateProps } from '../types'
import { useProfileView } from '../kit/useProfileView'
import { Portrait, QuickActions, SocialIcons, cx } from '../kit/parts'
import s from './MinimalPersonal.module.scss'

/** Free · Minimal Personal — a quiet, typographic page: name and story first, everything else in the margins. */
export default function MinimalPersonal(props: TemplateProps) {
  const v = useProfileView(props)
  const { data } = v
  return (
    <div className={cx(s.page, props.compact && s.compact)} style={v.style}>
      {v.cover && <div className={s.cover} style={{ backgroundImage: `url("${v.cover}")` }} aria-hidden />}
      <main className={s.column}>
        <header className={s.header}>
          <Portrait v={v} className={s.photo} />
          <h1 className={s.name}>{v.fullName}</h1>
          <p className={s.role}>
            {v.designation}
            {v.company && <span> at {v.company}</span>}
          </p>
          {v.mode.contact.location && <p className={s.place}>{v.mode.contact.location}</p>}
        </header>

        {v.show('about') && data.summary && <p className={s.bio}>{data.summary}</p>}

        <QuickActions v={v} className={s.links} itemClassName={s.link} iconSize={15} />
        <SocialIcons v={v} className={s.social} itemClassName={s.socialItem} />
        {props.actions && <div className={s.actions}>{props.actions}</div>}

        {v.show('experience') && data.experiences.length > 0 && (
          <section className={s.section}>
            <h2>Now &amp; before</h2>
            <ul className={s.plain}>
              {data.experiences.slice(0, props.compact ? 4 : undefined).map((w, i) => (
                <li key={i}>
                  <strong>{w.title}</strong>, {w.company}
                  {w.dateRange && <span className={s.muted}> · {w.dateRange}</span>}
                </li>
              ))}
            </ul>
          </section>
        )}
        {v.show('skills') && data.skillCount > 0 && (
          <section className={s.section}>
            <h2>Good at</h2>
            <p className={s.inline}>{data.skillGroups.flatMap((g) => g.items.map((i) => i.name)).join(' · ')}</p>
          </section>
        )}
        {v.show('services') && data.services.length > 0 && (
          <section className={s.section}>
            <h2>I can help with</h2>
            <ul className={s.plain}>
              {data.services.map((sv, i) => (
                <li key={i}>
                  <strong>{sv.name}</strong>
                  {sv.description && <span className={s.muted}> — {sv.description}</span>}
                </li>
              ))}
            </ul>
          </section>
        )}
        {v.show('custom') &&
          data.customSections.map((c, i) => (
            <section key={i} className={s.section}>
              <h2>{c.title}</h2>
              <p className={s.prose}>{c.content}</p>
            </section>
          ))}
      </main>
    </div>
  )
}
