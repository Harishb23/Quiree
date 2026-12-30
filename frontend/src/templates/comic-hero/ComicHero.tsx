import type { TemplateProps } from '../types'
import { stagger } from '../../lib/motion'
import { useProfileView } from '../kit/useProfileView'
import { ProfileSections } from '../kit/ProfileSections'
import { Portrait, QuickActions, cx } from '../kit/parts'
import { fit, highlights, introOf, useFonts, workingSince } from '../kit/premium'
import s from './ComicHero.module.scss'

const burst = (points: number, outer: number, inner: number) =>
  'M' +
  Array.from({ length: points * 2 }, (_, k) => {
    const a = (k * Math.PI) / points
    const r = k % 2 ? inner : outer * (k % 4 ? 0.88 : 1)
    return `${(Math.sin(a) * r).toFixed(1)} ${(-Math.cos(a) * r).toFixed(1)}`
  }).join('L') +
  'z'

/** Pro · Comic Hero — a comic page with you as its hero: the panels jump in one by one and the speech bubble pops up. */
export default function ComicHero(props: TemplateProps) {
  useFonts('Bangers', 'Comic Neue:wght@400;700')
  const v = useProfileView(props)
  const still = props.compact
  const hasSkills = v.show('skills') && v.mode.skills.length > 0
  const list = highlights(v)
  const powers = (hasSkills ? v.mode.skills.map((x) => x.name) : list.names).slice(0, 6)
  const project = v.show('projects') ? v.data.projects[0] : undefined
  const since = workingSince(v)
  const years = since ? new Date().getFullYear() - since : 0
  const words = introOf(v, 46)
  return (
    <div className={cx(s.page, still && s.still)} style={v.style}>
      <header className={s.top}>
        <div className={s.hero}>
          <div className={s.sky} data-photo={!!v.photo || undefined}>
            <Portrait v={v} className={s.photo} />
            <span className={s.dots} aria-hidden />
          </div>
          <h1 style={fit(v.fullName, 5)}>
            {v.fullName.split(/\s+/).map((w, i) => (
              <span key={i}>{w} </span>
            ))}
          </h1>
          <p className={s.bubble}>{words && !words.endsWith('…') && words.length <= 46 ? words : v.firstName.length > 11 ? 'Hello there!' : `Hi, I'm ${v.firstName}!`}</p>
          <p className={s.caption}>{[v.designation, v.company].filter(Boolean).join(' at ')}!</p>
          {years > 0 && (
            <svg className={s.years} viewBox="-75 -75 150 150" role="img" aria-label={`${years} ${years === 1 ? 'year' : 'years'} of experience`}>
              <path d={burst(13, 72, 50)} fill="var(--main)" stroke="#111" strokeWidth="4" />
              <path d={burst(13, 58, 42)} fill="var(--sun)" />
              <text y="4" textAnchor="middle" fontSize="42">
                {years}
              </text>
              <text y="26" textAnchor="middle" fontSize="22">
                {years === 1 ? 'year!' : 'years!'}
              </text>
            </svg>
          )}
        </div>
        {(powers.length > 0 || project) && (
          <div className={s.strip}>
            {powers.length > 0 && (
              <div className={s.panel} style={stagger(1)}>
                <p>{hasSkills ? 'Super powers' : list.title}</p>
                <ul>
                  {powers.map((name, i) => (
                    <li key={i}>{name}</li>
                  ))}
                </ul>
              </div>
            )}
            {project && (
              <div className={s.panel} style={stagger(2)}>
                <p>The mission</p>
                <b>{project.title}</b>
                {(project.outcome ?? project.description) && <span>{project.outcome ?? project.description}</span>}
              </div>
            )}
          </div>
        )}
        <div className={s.contact}>
          <QuickActions v={v} className={s.quick} itemClassName={s.action} iconSize={21} />
          {props.actions && <div className={s.actions}>{props.actions}</div>}
        </div>
      </header>
      <ProfileSections v={v} still={still} className={s.rest} />
    </div>
  )
}
