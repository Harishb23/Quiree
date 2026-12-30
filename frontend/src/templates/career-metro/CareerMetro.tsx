import type { TemplateProps } from '../types'
import { stagger } from '../../lib/motion'
import { useProfileView } from '../kit/useProfileView'
import { ProfileSections } from '../kit/ProfileSections'
import { Portrait, QuickActions, cx } from '../kit/parts'
import { careerStops, fit, highlights, useFonts, type Stop } from '../kit/premium'
import s from './CareerMetro.module.scss'

/** Pro · Career Metro — studies and jobs as the stops of a metro line, with a train on its way to today. */
export default function CareerMetro(props: TemplateProps) {
  useFonts('Space Grotesk:wght@500;600;700')
  const v = useProfileView(props)
  const still = props.compact
  const career = careerStops(v).slice(-6)
  const branch = [
    ...(v.show('achievements') ? v.data.achievements.map((a) => a.title) : []),
    ...(v.show('certifications') ? v.data.certifications.map((c) => c.name) : []),
    ...(v.show('services') ? v.data.services.map((x) => x.name) : []),
  ].slice(0, 3)
  // Without a career the line runs through what the person does.
  const stops: Stop[] = career.length ? career : highlights(v).names.slice(0, 5).map((title) => ({ kind: 'work', year: null, title, place: null, now: false }))
  const signs = v.designation.split(/\s+/).map((w) => w.replace(/[^\p{L}\p{N}]/gu, '').slice(0, 1).toUpperCase()).filter(Boolean).slice(0, 3)
  return (
    <div className={cx(s.page, still && s.still)} style={v.style}>
      <header className={s.top}>
        <div className={s.sign}>
          <div className={s.signText}>
            <p className={s.lines} aria-hidden>
              {signs.map((x, i) => (
                <b key={i}>{x}</b>
              ))}
            </p>
            <h1 style={fit(v.fullName, 6)}>{v.fullName}</h1>
            <p>{[v.designation, v.company].filter(Boolean).join(', ')}</p>
          </div>
          <Portrait v={v} className={s.portrait} />
        </div>
        <div className={s.map}>
          {stops.length > 0 && (
            <ol className={s.line} aria-label="Career" data-start={stops[0]!.kind}>
              {stops.map((stop, i) => (
                <li key={i} data-kind={stop.kind} data-now={(career.length > 0 && i === stops.length - 1) || undefined} style={stagger(i)}>
                  {(stop.year || stop.now) && <span>{stop.now ? `${stop.year ? `${stop.year}, ` : ''}today` : stop.year}</span>}
                  <strong>{stop.title}</strong>
                  {stop.place && <span>{stop.place}</span>}
                </li>
              ))}
              <li className={s.track} aria-hidden>
                <i>
                  <svg width="30" height="46" viewBox="0 0 30 46">
                    <rect x="1.5" y="1.5" width="27" height="43" rx="9" fill="var(--main)" stroke="#fff" strokeWidth="3" />
                    <rect x="7" y="29" width="16" height="9" rx="3" fill="#fff" />
                    <path d="M8 10h14M8 17h14" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity="0.6" />
                  </svg>
                </i>
              </li>
            </ol>
          )}
          {branch.length > 0 && (
            <ul className={s.branch}>
              {branch.map((b, i) => (
                <li key={i} style={stagger(i)}>
                  <strong>{b}</strong>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className={s.exit}>
          <QuickActions v={v} className={s.quick} itemClassName={s.action} iconSize={20} />
          {props.actions && <div className={s.actions}>{props.actions}</div>}
        </div>
      </header>
      <ProfileSections v={v} still={still} />
    </div>
  )
}
