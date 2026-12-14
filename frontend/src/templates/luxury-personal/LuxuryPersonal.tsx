import { ChevronDown } from 'lucide-react'
import type { TemplateProps } from '../types'
import { useProfileView } from '../kit/useProfileView'
import { Portrait, Reveal, VideoBlock, cx } from '../kit/parts'
import s from './LuxuryPersonal.module.scss'

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']

/**
 * Pro · Luxury Personal — a cinematic full-screen cover, refined serif typography, ivory and champagne,
 * sections that reveal as you scroll, and understated text links instead of buttons.
 */
export default function LuxuryPersonal(props: TemplateProps) {
  const v = useProfileView(props)
  const { data } = v
  const still = props.compact
  return (
    <div className={cx(s.page, still && s.still)} style={v.style}>
      <header className={s.cover}>
        <div className={s.coverImg} style={v.cover ? { backgroundImage: `url("${v.cover}")` } : undefined} aria-hidden />
        <div className={s.coverShade} aria-hidden />
        <div className={s.coverInner}>
          <span className={s.mono}>{v.initials}</span>
          <h1 className={s.name}>{v.fullName}</h1>
          <p className={s.title}>{v.designation}</p>
        </div>
        {!still && (
          <a href="#luxury-story" className={s.scroll} aria-label="Scroll to profile">
            <ChevronDown aria-hidden />
          </a>
        )}
      </header>

      <main className={s.main} id="luxury-story">
        <Reveal className={s.portraitBlock} disabled={still}>
          <Portrait v={v} className={s.portrait} />
          <div>
            {v.show('about') && data.summary && <p className={s.story}>{data.summary}</p>}
            {v.company && <p className={s.signature}>— {v.company}</p>}
          </div>
        </Reveal>

        {v.video && (
          <Reveal className={s.section} disabled={still}>
            <h2 className={s.h2}>A moment with {v.firstName}</h2>
            <VideoBlock v={v} className={s.video} />
          </Reveal>
        )}

        {v.show('services') && data.services.length > 0 && (
          <Reveal className={s.section} disabled={still}>
            <h2 className={s.h2}>Offerings</h2>
            <ol className={s.offerings}>
              {data.services.map((sv, i) => (
                <li key={i}>
                  <span className={s.roman}>{ROMAN[i] ?? i + 1}</span>
                  <div>
                    <h3>{sv.name}</h3>
                    {sv.description && <p>{sv.description}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
        )}

        {v.show('achievements') && data.achievements.length > 0 && (
          <Reveal className={s.section} disabled={still}>
            <h2 className={s.h2}>Milestones</h2>
            <div className={s.milestones}>
              {data.achievements.map((a, i) => (
                <div key={i}>
                  <span>{a.dateLabel || ROMAN[i]}</span>
                  <p>{a.title}</p>
                </div>
              ))}
            </div>
          </Reveal>
        )}

        {v.show('experience') && data.experiences.length > 0 && (
          <Reveal className={s.section} disabled={still}>
            <h2 className={s.h2}>Journey</h2>
            <ul className={s.journey}>
              {data.experiences.map((w, i) => (
                <li key={i}>
                  <em>{w.title}</em>, {w.company}
                  <span>{w.dateRange}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        )}

        <Reveal className={cx(s.section, s.contact)} disabled={still}>
          <h2 className={s.h2}>Correspondence</h2>
          <ul className={s.textLinks}>
            {v.quickActions.map((a) => (
              <li key={a.key}>
                <a href={a.href} data-action={a.key} target={a.external ? '_blank' : undefined} rel={a.external ? 'noopener noreferrer' : undefined}>
                  {a.label}
                </a>
              </li>
            ))}
            {v.show('social') &&
              data.socialLinks.map((l) => (
                <li key={l.platform}>
                  <a href={l.href} target="_blank" rel="noopener noreferrer" data-social={l.platform}>
                    {l.label}
                  </a>
                </li>
              ))}
          </ul>
          {props.actions && <div className={s.actions}>{props.actions}</div>}
        </Reveal>
      </main>
    </div>
  )
}
