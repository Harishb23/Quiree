import { Award, BriefcaseBusiness, FolderKanban, Quote } from 'lucide-react'
import type { TemplateProps } from '../types'
import { useProfileView } from '../kit/useProfileView'
import { ActionIcon, Portrait, Reveal, SocialIcons, VideoBlock, cx } from '../kit/parts'
import s from './ExecutiveElite.module.scss'

function years(experiences: { startDate?: string | null }[]): number {
  const starts = experiences.map((e) => e.startDate).filter((d): d is string => !!d).map((d) => new Date(d).getTime())
  if (!starts.length) return 0
  return Math.max(0, Math.floor((Date.now() - Math.min(...starts)) / 31_557_600_000))
}

/**
 * Pro · Executive Elite — black, charcoal and gold. Cinematic cover, animated introduction, an at-a-glance
 * strip, achievements, a gold experience timeline and a horizontally scrolling project portfolio.
 */
export default function ExecutiveElite(props: TemplateProps) {
  const v = useProfileView(props)
  const { data } = v
  const still = props.compact
  const yrs = years(v.mode.workExperiences)
  const stats = [
    yrs > 0 && { value: `${yrs}+`, label: 'Years of leadership' },
    data.projects.length > 0 && { value: String(data.projects.length), label: 'Key projects' },
    data.achievements.length > 0 && { value: String(data.achievements.length), label: 'Recognitions' },
    data.services.length > 0 && { value: String(data.services.length), label: 'Advisory areas' },
  ].filter(Boolean) as { value: string; label: string }[]

  return (
    <div className={cx(s.page, still && s.still)} style={v.style}>
      <header className={s.hero}>
        <div className={s.coverImg} style={v.cover ? { backgroundImage: `url("${v.cover}")` } : undefined} aria-hidden />
        <div className={s.heroShade} aria-hidden />
        <div className={s.heroInner}>
          <div className={s.ring}>
            <Portrait v={v} className={s.photo} />
          </div>
          <p className={cx(s.eyebrow, s.intro1)}>{v.mode.modeName}</p>
          <h1 className={cx(s.name, s.intro2)}>{v.fullName}</h1>
          <p className={cx(s.title, s.intro3)}>
            {v.designation}
            {v.company && (
              <>
                <span className={s.sep} aria-hidden>
                  ◆
                </span>
                {v.company}
              </>
            )}
          </p>
          <div className={cx(s.contactRow, s.intro4)}>
            {v.quickActions.map((a) => (
              <a key={a.key} href={a.href} className={s.goldBtn} data-action={a.key} target={a.external ? '_blank' : undefined} rel={a.external ? 'noopener noreferrer' : undefined}>
                <ActionIcon kind={a.key} size={16} />
                <span>{a.label}</span>
              </a>
            ))}
          </div>
          <SocialIcons v={v} className={s.social} itemClassName={s.socialItem} />
          {props.actions && <div className={s.actions}>{props.actions}</div>}
        </div>
      </header>

      {stats.length > 0 && (
        <div className={s.stats}>
          {stats.map((st) => (
            <div key={st.label}>
              <strong>{st.value}</strong>
              <span>{st.label}</span>
            </div>
          ))}
        </div>
      )}

      <main className={s.main}>
        {v.show('about') && data.summary && (
          <Reveal className={s.statement} disabled={still}>
            <Quote className={s.quoteIcon} aria-hidden />
            <p>{data.summary}</p>
          </Reveal>
        )}

        {v.video && (
          <Reveal className={s.section} disabled={still}>
            <h2 className={s.h2}>In conversation</h2>
            <VideoBlock v={v} className={s.video} />
          </Reveal>
        )}

        {v.show('achievements') && data.achievements.length > 0 && (
          <Reveal className={s.section} disabled={still}>
            <h2 className={s.h2}>
              <Award aria-hidden /> Distinctions
            </h2>
            <div className={s.awards}>
              {data.achievements.map((a, i) => (
                <article key={i} className={s.award}>
                  <span className={s.awardNo}>{String(i + 1).padStart(2, '0')}</span>
                  <h3>{a.title}</h3>
                  {a.description && <p>{a.description}</p>}
                  {a.dateLabel && <small>{a.dateLabel}</small>}
                </article>
              ))}
            </div>
          </Reveal>
        )}

        {v.show('experience') && data.experiences.length > 0 && (
          <Reveal className={s.section} disabled={still}>
            <h2 className={s.h2}>
              <BriefcaseBusiness aria-hidden /> Leadership journey
            </h2>
            <ol className={s.timeline}>
              {data.experiences.map((w, i) => (
                <li key={i}>
                  <span className={s.when}>{w.dateRange}</span>
                  <div className={s.role}>
                    <h3>{w.title}</h3>
                    <p className={s.org}>{w.company}</p>
                    {w.description && <p className={s.desc}>{w.description}</p>}
                    {w.bullets.length > 0 && (
                      <ul>
                        {w.bullets.slice(0, props.compact ? 4 : undefined).map((b, j) => (
                          <li key={j}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
        )}

        {v.show('projects') && data.projects.length > 0 && (
          <Reveal className={s.section} disabled={still}>
            <h2 className={s.h2}>
              <FolderKanban aria-hidden /> Portfolio
            </h2>
            <div className={s.rail}>
              {data.projects.map((p, i) => (
                <article key={i} className={s.project}>
                  <span className={s.projectNo}>{String(i + 1).padStart(2, '0')}</span>
                  <h3>{p.title}</h3>
                  {p.role && <p className={s.org}>{p.role}</p>}
                  {p.outcome && <p className={s.outcome}>{p.outcome}</p>}
                  {!p.outcome && p.description && <p className={s.desc}>{p.description}</p>}
                  {p.href && (
                    <a href={p.href} target="_blank" rel="noopener noreferrer" className={s.more}>
                      View project →
                    </a>
                  )}
                </article>
              ))}
            </div>
          </Reveal>
        )}

        {v.show('services') && data.services.length > 0 && (
          <Reveal className={s.section} disabled={still}>
            <h2 className={s.h2}>Advisory</h2>
            <ul className={s.services}>
              {data.services.map((sv, i) => (
                <li key={i}>
                  <h3>{sv.name}</h3>
                  {sv.description && <p>{sv.description}</p>}
                </li>
              ))}
            </ul>
          </Reveal>
        )}
      </main>
      <footer className={s.footer}>
        <span>{v.fullName}</span>
        <span className={s.footerLine} aria-hidden />
        <span>{v.data.profileUrlLabel}</span>
      </footer>
    </div>
  )
}
