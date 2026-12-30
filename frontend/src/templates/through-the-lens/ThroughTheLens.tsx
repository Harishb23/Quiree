import type { TemplateProps } from '../types'
import { stagger } from '../../lib/motion'
import { useProfileView } from '../kit/useProfileView'
import { ProfileSections } from '../kit/ProfileSections'
import { Portrait, QuickActions, cx } from '../kit/parts'
import { fit, highlights, placeOf, useFonts, workingSince } from '../kit/premium'
import s from './ThroughTheLens.module.scss'

const BLADES = 7
const corner = (k: number, r: number) => {
  const a = (k * 2 * Math.PI) / BLADES
  return { x: Math.sin(a) * r, y: -Math.cos(a) * r }
}
/** One blade: along a side of the opening and far beyond it, so that it still covers everything when it is closed. */
const blade = (k: number) => {
  const on = (i: number) => {
    const a = corner(i, 82)
    const b = corner(i + 1, 82)
    return { x: b.x + (b.x - a.x) * 9, y: b.y + (b.y - a.y) * 9 }
  }
  return `M${[corner(k, 82), corner(k + 1, 82), on(k), on(k - 1)].map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L')}z`
}
const short = (text: string) => (text.length > 19 ? `${text.slice(0, 18).trim()}…` : text)

/** Pro · Through the Lens — for photographers and creators: the shutter opens on your photo, the work follows as negatives. */
export default function ThroughTheLens(props: TemplateProps) {
  useFonts('Sora:wght@400;500;600;700')
  const v = useProfileView(props)
  const still = props.compact
  const { names } = highlights(v)
  const work = v.show('projects') && v.data.projects.length ? v.data.projects.map((p) => p.title) : names
  const since = workingSince(v)
  return (
    <div className={cx(s.page, still && s.still)} style={v.style}>
      <header className={s.top}>
        <div className={s.lens}>
          <Portrait v={v} className={s.photo} />
          <svg viewBox="-195 -195 390 390" aria-hidden>
            <defs>
              <linearGradient id="lensMetal" x1="0" y1="0" x2="1" y2="1">
                <stop stopColor="#5a5e65" />
                <stop offset="0.5" stopColor="#1b1c1f" />
                <stop offset="1" stopColor="#4a4d53" />
              </linearGradient>
              <clipPath id="lensHole">
                <circle r="103" />
              </clipPath>
            </defs>
            <g clipPath="url(#lensHole)">
              <g className={s.shutter}>
                {Array.from({ length: BLADES }, (_, k) => (
                  <path key={k} d={blade(k)} fill="#0d0e10" stroke="#50545b" strokeWidth="1.3" />
                ))}
              </g>
            </g>
            <path fillRule="evenodd" d="M-178 0a178 178 0 1 0 356 0a178 178 0 1 0-356 0zM-102 0a102 102 0 1 0 204 0a102 102 0 1 0-204 0z" fill="url(#lensMetal)" />
            {Array.from({ length: 90 }, (_, k) => (
              <path key={k} d="M0-177V-163" stroke="#0b0b0d" strokeWidth="5" transform={`rotate(${k * 4})`} />
            ))}
            <circle r="156" fill="none" stroke="#0b0b0d" strokeWidth="3" />
            <circle r="104" fill="none" stroke="#0b0b0d" strokeWidth="6" />
            <g className={s.ring}>
              <path id="lensRing" d="M-88.4 88.4A125 125 0 1 1 88.4 88.4" fill="none" />
              {names.slice(0, 3).map((name, i, all) => (
                <text key={i} textAnchor="middle" fill={i === (all.length > 2 ? 1 : 0) ? 'var(--main)' : '#f3f0ea'}>
                  <textPath href="#lensRing" startOffset={`${((i + 0.5) * 100) / all.length}%`}>
                    {short(name)}
                  </textPath>
                </text>
              ))}
            </g>
            <path d="M-88-58a106 106 0 0 1 60-44" stroke="#fff" strokeWidth="7" opacity="0.4" fill="none" strokeLinecap="round" />
          </svg>
        </div>
        <div className={s.info}>
          <h1 style={fit(v.fullName, 5)}>{v.fullName}</h1>
          <p className={s.role}>{[v.designation, v.company].filter(Boolean).join(', ')}</p>
          <p className={s.where}>{[placeOf(v), since && `since ${since}`].filter(Boolean).join(', ')}</p>
        </div>
        {work.length > 0 && (
          <div className={s.film} aria-hidden>
            <ul>
              {work.slice(0, 8).map((name, i) => (
                <li key={i} style={stagger(i)}>
                  <i>{i + 1}</i>
                  <b>{name}</b>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className={s.contact}>
          <QuickActions v={v} className={s.quick} itemClassName={s.action} showLabels={false} iconSize={21} />
          {props.actions && <div className={s.actions}>{props.actions}</div>}
        </div>
      </header>
      <ProfileSections v={v} still={still} className={s.rest} />
    </div>
  )
}
