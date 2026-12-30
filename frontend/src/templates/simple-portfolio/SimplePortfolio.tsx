import { ArrowUpRight } from 'lucide-react'
import type { TemplateProps } from '../types'
import { useProfileView } from '../kit/useProfileView'
import { Portrait, QuickActions, SocialIcons, cx } from '../kit/parts'
import { FadeImg } from '../../components/ui/FadeImg'
import s from './SimplePortfolio.module.scss'

/** Free · Simple Portfolio — header bar, one-line intro, a numbered project grid and compact experience rows. */
export default function SimplePortfolio(props: TemplateProps) {
  const v = useProfileView(props)
  const { data } = v
  const email = v.quickActions.find((a) => a.key === 'email')
  return (
    <div className={cx(s.page, props.compact && s.compact)} style={v.style}>
      <header className={s.bar}>
        <div className={s.who}>
          <Portrait v={v} className={s.avatar} />
          <span>{v.fullName}</span>
        </div>
        {email && (
          <a href={email.href} className={s.hire} data-action="email">
            Contact
          </a>
        )}
      </header>

      <main className={s.main}>
        <section className={s.intro}>
          <p className={s.kicker}>{v.designation}</p>
          <h1>{v.data.summary ? firstSentence(v.data.summary) : `Hi, I’m ${v.firstName}.`}</h1>
          {v.cover && <FadeImg src={v.cover} alt="" className={s.cover} />}
        </section>

        {v.show('projects') && data.projects.length > 0 && (
          <section>
            <h2 className={s.h2}>Selected work</h2>
            <div className={s.grid}>
              {data.projects.map((p, i) => {
                const body = (
                  <>
                    <span className={s.index}>{String(i + 1).padStart(2, '0')}</span>
                    <h3>
                      {p.title} {p.href && <ArrowUpRight size={16} aria-hidden />}
                    </h3>
                    {p.description && <p>{p.description}</p>}
                    {p.tech.length > 0 && <p className={s.tech}>{p.tech.join(' / ')}</p>}
                  </>
                )
                return p.href ? (
                  <a key={i} className={s.project} href={p.href} target="_blank" rel="noopener noreferrer">
                    {body}
                  </a>
                ) : (
                  <article key={i} className={s.project}>
                    {body}
                  </article>
                )
              })}
            </div>
          </section>
        )}

        <div className={s.two}>
          {v.show('experience') && data.experiences.length > 0 && (
            <section>
              <h2 className={s.h2}>Experience</h2>
              <ul className={s.rows}>
                {data.experiences.map((w, i) => (
                  <li key={i}>
                    <span>{w.title}</span>
                    <span className={s.muted}>{w.company}</span>
                    <span className={s.muted}>{w.dateRange}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {v.show('skills') && data.skillCount > 0 && (
            <section>
              <h2 className={s.h2}>Tools &amp; skills</h2>
              <p className={s.skills}>{data.skillGroups.flatMap((g) => g.items.map((x) => x.name)).join(', ')}</p>
            </section>
          )}
        </div>

        <footer className={s.footer}>
          <QuickActions v={v} className={s.links} itemClassName={s.link} iconSize={16} />
          <SocialIcons v={v} className={s.social} itemClassName={s.socialItem} />
          {props.actions && <div className={s.actions}>{props.actions}</div>}
        </footer>
      </main>
    </div>
  )
}

function firstSentence(text: string): string {
  const m = /^(.{20,160}?[.!?])(\s|$)/.exec(text.trim())
  return m ? m[1]! : text.length > 160 ? `${text.slice(0, 157)}…` : text
}
