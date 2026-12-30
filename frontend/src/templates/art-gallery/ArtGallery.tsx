import type { TemplateProps } from '../types'
import { stagger } from '../../lib/motion'
import { useProfileView } from '../kit/useProfileView'
import { ProfileSections } from '../kit/ProfileSections'
import { Portrait, QuickActions, cx } from '../kit/parts'
import { fit, highlights, useFonts, workingSince } from '../kit/premium'
import s from './ArtGallery.module.scss'

/** Small abstract paintings, one after the other for the works on the wall. */
const PAINTINGS = [
  <>
    <path fill="#f3b63f" d="M0 0h92v70H0z" />
    <circle cx="30" cy="36" r="21" fill="#d6402b" />
    <path d="M50 0h42v70H70z" fill="#1d4e89" />
  </>,
  <>
    <path fill="#dfeadf" d="M0 0h92v70H0z" />
    <path d="M0 44q23-26 46 0t46 0v26H0z" fill="#2c7a5f" />
    <path d="M0 57q23-18 46 0t46 0v13H0z" fill="#174c3c" />
    <circle cx="66" cy="18" r="9" fill="#f08a4b" />
  </>,
  <>
    <path fill="#1b1f3b" d="M0 0h92v70H0z" />
    <path d="M8 62 46 8l38 54z" fill="none" stroke="#f4d35e" strokeWidth="5" />
    <path d="M26 62 46 34l20 28z" fill="#ee6c4d" />
  </>,
  <>
    <path fill="#efe3cf" d="M0 0h92v70H0z" />
    <path d="M0 70V34a34 34 0 0 1 68 0v36z" fill="#b4472e" />
    <path d="M17 70V38a17 17 0 0 1 34 0v32z" fill="#f2c078" />
    <circle cx="78" cy="16" r="7" fill="#33507a" />
  </>,
]

/** Pro · Art Gallery — you are the main exhibit: the spotlight goes on, and your works hang on the wall beside you. */
export default function ArtGallery(props: TemplateProps) {
  useFonts('Instrument Serif', 'Instrument Sans:wght@500;600;700')
  const v = useProfileView(props)
  const still = props.compact
  const works = (v.show('projects') && v.data.projects.length ? v.data.projects.map((p) => p.title) : highlights(v).names).slice(0, 4)
  const about = v.show('skills') ? v.mode.skills.slice(0, 3).map((x) => x.name) : []
  const since = workingSince(v)
  return (
    <div className={cx(s.page, still && s.still)} style={v.style}>
      <header className={s.top}>
        <span className={s.rail} aria-hidden />
        <div className={s.wall}>
          <div className={s.exhibit}>
            <span className={s.lamp} aria-hidden />
            <span className={s.light} aria-hidden />
            <div className={s.frame}>
              <Portrait v={v} className={s.photo} />
            </div>
          </div>
          <div className={s.side}>
            <div className={s.plaque}>
              <h1 style={fit(v.fullName, 6)}>{v.fullName}</h1>
              <p>{[v.designation, v.company].filter(Boolean).join(', ')}</p>
              {(about.length > 0 || since) && <p>{[about.join(', '), since && `${since} to today`].filter(Boolean).join('. ')}</p>}
            </div>
            {works.length > 0 && (
              <ul className={s.works}>
                {works.map((name, i) => (
                  <li key={i} style={stagger(i)}>
                    <svg viewBox="0 0 92 70" preserveAspectRatio="xMidYMid slice" aria-hidden>
                      {PAINTINGS[i]}
                    </svg>
                    {name}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <div className={s.floor}>
          <div>
            <QuickActions v={v} className={s.quick} itemClassName={s.action} showLabels={false} iconSize={21} />
            {props.actions && <div className={s.actions}>{props.actions}</div>}
          </div>
        </div>
      </header>
      <ProfileSections v={v} still={still} className={s.rest} />
    </div>
  )
}
