import { ArrowUpRight, Quote } from 'lucide-react'
import type { TemplateProps } from '../types'
import { useProfileView } from '../kit/useProfileView'
import { Portrait, QuickActions, Reveal, SocialIcons, VideoBlock, cx } from '../kit/parts'
import { FadeImg } from '../../components/ui/FadeImg'
import s from './PortfolioPro.module.scss'

const TESTIMONIAL = /testimonial|review|feedback|client|said|recommend/i

/**
 * Pro · Creative Portfolio Pro — editorial layout: oversized intro, a featured project, a gallery grid,
 * skill meters, an experience table, achievements and testimonials, ending with a big "Let's talk".
 */
export default function PortfolioPro(props: TemplateProps) {
  const v = useProfileView(props)
  const { data } = v
  const still = props.compact
  const [featured, ...rest] = data.projects
  const testimonials = data.customSections.filter((c) => TESTIMONIAL.test(c.title))
  const otherCustom = data.customSections.filter((c) => !TESTIMONIAL.test(c.title))
  const email = v.quickActions.find((a) => a.key === 'email')
  const skills = data.skillGroups.flatMap((g) => g.items)

  return (
    <div className={cx(s.page, still && s.still)} style={v.style}>
      <header className={s.hero}>
        <div className={s.heroText}>
          <p className={s.label}>Portfolio — {new Date().getFullYear()}</p>
          <h1 className={s.big}>
            {v.firstName}
            <span className={s.dot}>.</span>
            <br />
            <em>{v.designation}</em>
          </h1>
          {v.show('about') && data.summary && <p className={s.lede}>{data.summary}</p>}
        </div>
        <div className={s.heroMedia}>
          {v.cover ? <FadeImg src={v.cover} alt="" className={s.coverImg} /> : <div className={s.coverFill} aria-hidden />}
          <Portrait v={v} className={s.photo} />
        </div>
      </header>

      <main className={s.main}>
        {v.show('projects') && featured && (
          <Reveal className={s.featured} disabled={still}>
            <span className={s.label}>Featured project</span>
            <h2>{featured.title}</h2>
            <div className={s.featuredGrid}>
              <p>{featured.description ?? featured.outcome}</p>
              <dl>
                {featured.role && (
                  <>
                    <dt>Role</dt>
                    <dd>{featured.role}</dd>
                  </>
                )}
                {featured.tech.length > 0 && (
                  <>
                    <dt>Tools</dt>
                    <dd>{featured.tech.join(', ')}</dd>
                  </>
                )}
                {featured.outcome && featured.description && (
                  <>
                    <dt>Outcome</dt>
                    <dd>{featured.outcome}</dd>
                  </>
                )}
              </dl>
            </div>
            {featured.href && (
              <a href={featured.href} target="_blank" rel="noopener noreferrer" className={s.textLink}>
                View case study <ArrowUpRight size={16} aria-hidden />
              </a>
            )}
          </Reveal>
        )}

        {v.show('projects') && rest.length > 0 && (
          <Reveal className={s.section} disabled={still}>
            <h2 className={s.h2}>More work</h2>
            <div className={s.gallery}>
              {rest.map((p, i) => (
                <a key={i} href={p.href ?? undefined} target={p.href ? '_blank' : undefined} rel="noopener noreferrer" className={cx(s.tile, i % 3 === 0 && s.tall)}>
                  <span className={s.tileNo}>{String(i + 2).padStart(2, '0')}</span>
                  <h3>{p.title}</h3>
                  {p.role && <p>{p.role}</p>}
                </a>
              ))}
            </div>
          </Reveal>
        )}

        {v.video && (
          <Reveal className={s.section} disabled={still}>
            <h2 className={s.h2}>Showreel</h2>
            <VideoBlock v={v} className={s.video} title="Showreel" />
          </Reveal>
        )}

        <div className={s.split}>
          {v.show('skills') && skills.length > 0 && (
            <Reveal className={s.section} disabled={still}>
              <h2 className={s.h2}>Capabilities</h2>
              <ul className={s.meters}>
                {skills.slice(0, props.compact ? 10 : undefined).map((k) => (
                  <li key={k.name}>
                    <span>{k.name}</span>
                    <span className={s.bar}>
                      <span style={{ width: `${Math.min(100, Math.max(25, k.level ?? 75))}%` }} />
                    </span>
                  </li>
                ))}
              </ul>
            </Reveal>
          )}
          {v.show('achievements') && data.achievements.length > 0 && (
            <Reveal className={s.section} disabled={still}>
              <h2 className={s.h2}>Recognition</h2>
              <ul className={s.awards}>
                {data.achievements.map((a, i) => (
                  <li key={i}>
                    <strong>{a.title}</strong>
                    <span>{a.dateLabel}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          )}
        </div>

        {v.show('experience') && data.experiences.length > 0 && (
          <Reveal className={s.section} disabled={still}>
            <h2 className={s.h2}>Experience</h2>
            <table className={s.table}>
              <tbody>
                {data.experiences.map((w, i) => (
                  <tr key={i}>
                    <td>{w.dateRange}</td>
                    <td>
                      <strong>{w.title}</strong>
                    </td>
                    <td>{w.company}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Reveal>
        )}

        {v.show('custom') && testimonials.length > 0 && (
          <Reveal className={s.section} disabled={still}>
            <h2 className={s.h2}>Kind words</h2>
            <div className={s.quotes}>
              {testimonials.map((t, i) => (
                <figure key={i}>
                  <Quote aria-hidden />
                  <blockquote>{t.content}</blockquote>
                  <figcaption>{t.title}</figcaption>
                </figure>
              ))}
            </div>
          </Reveal>
        )}
        {v.show('custom') &&
          otherCustom.map((c, i) => (
            <Reveal key={i} className={s.section} disabled={still}>
              <h2 className={s.h2}>{c.title}</h2>
              <p className={s.prose}>{c.content}</p>
            </Reveal>
          ))}
      </main>

      <footer className={s.footer}>
        <p className={s.label}>Have a project in mind?</p>
        {email ? (
          <a href={email.href} className={s.talk} data-action="email">
            Let’s talk <ArrowUpRight aria-hidden />
          </a>
        ) : (
          <p className={s.talk}>Let’s talk</p>
        )}
        <QuickActions v={v} className={s.links} itemClassName={s.link} iconSize={16} />
        <SocialIcons v={v} className={s.social} itemClassName={s.socialItem} />
        {props.actions && <div className={s.actions}>{props.actions}</div>}
      </footer>
    </div>
  )
}
