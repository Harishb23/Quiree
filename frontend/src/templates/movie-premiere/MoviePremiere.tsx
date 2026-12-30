import type { TemplateProps } from '../types'
import { stagger } from '../../lib/motion'
import { useProfileView } from '../kit/useProfileView'
import { ProfileSections } from '../kit/ProfileSections'
import { Portrait, QuickActions, cx } from '../kit/parts'
import { fit, highlights, introOf, useFonts } from '../kit/premium'
import s from './MoviePremiere.module.scss'

function Laurel() {
  return (
    <svg width="20" height="38" viewBox="0 0 22 40" fill="currentColor" aria-hidden>
      {[0, 1, 2, 3, 4, 5].map((k) => {
        const x = k * k * 0.45
        const y = k * 5.6
        return (
          <g key={k}>
            <ellipse cx={6 + x} cy={6 + y} rx="2.4" ry="5" transform={`rotate(${k * 4 - 38} ${6 + x} ${6 + y})`} />
            <ellipse cx={11 + x} cy={8 + y} rx="1.9" ry="4" transform={`rotate(${k * 3 + 38} ${11 + x} ${8 + y})`} />
          </g>
        )
      })}
    </svg>
  )
}

/** Pro · Movie Premiere — a film poster: the projector starts, the title fades in, the projects run past as film. */
export default function MoviePremiere(props: TemplateProps) {
  useFonts('Anton', 'Barlow Condensed:wght@500;600;700')
  const v = useProfileView(props)
  const still = props.compact
  const awards = [
    ...(v.show('achievements') ? v.data.achievements.map((a) => a.title) : []),
    ...(v.show('certifications') ? v.data.certifications.map((c) => c.name) : []),
  ].slice(0, 2)
  const cast = v.show('skills') ? v.mode.skills.slice(0, 4).map((x) => x.name) : []
  const projects = v.show('projects') ? v.data.projects.map((p) => ({ name: p.title, note: p.role })) : []
  const frames = (projects.length ? projects : highlights(v).names.map((name) => ({ name, note: null }))).slice(0, 8)
  const tagline = introOf(v, 130)
  return (
    <div className={cx(s.page, still && s.still)} style={v.style}>
      <header className={s.top}>
        <div className={s.poster}>
          <Portrait v={v} className={s.photo} />
          <span className={s.tint} aria-hidden />
          <span className={s.beam} aria-hidden />
        </div>
        <div className={s.title}>
          {awards.length > 0 && (
            <ul className={s.awards}>
              {awards.map((a, i) => (
                <li key={i} style={stagger(i)}>
                  <Laurel />
                  <span>{a}</span>
                  <Laurel />
                </li>
              ))}
            </ul>
          )}
          <h1 style={fit(v.fullName)}>{v.fullName}</h1>
          {tagline && <p className={s.tagline}>{tagline}</p>}
          <p className={s.credits}>
            <b>{v.designation}</b>
            {v.company && (
              <>
                {' '}
                at <b>{v.company}</b>
              </>
            )}
            {cast.length > 0 && <span>with {cast.join(', ')}</span>}
          </p>
          <QuickActions v={v} className={s.quick} itemClassName={s.action} showLabels={false} iconSize={21} />
          {props.actions && <div className={s.actions}>{props.actions}</div>}
        </div>
        {frames.length > 0 && (
          <div className={s.reel} aria-hidden>
            <ul>
              {frames.map((f, i) => (
                <li key={i}>
                  <b>{f.name}</b>
                  {f.note && <span>{f.note}</span>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </header>
      <ProfileSections v={v} still={still} className={s.rest} />
    </div>
  )
}
