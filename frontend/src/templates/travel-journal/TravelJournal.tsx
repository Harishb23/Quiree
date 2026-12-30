import { Plane } from 'lucide-react'
import type { TemplateProps } from '../types'
import { stagger } from '../../lib/motion'
import { FadeImg } from '../../components/ui/FadeImg'
import { useProfileView } from '../kit/useProfileView'
import { ProfileSections } from '../kit/ProfileSections'
import { Portrait, QuickActions, cx } from '../kit/parts'
import { fit, introOf, placeOf, useFonts } from '../kit/premium'
import s from './TravelJournal.module.scss'

/** Pro · Travel Journal — a scrapbook page: photos and notes drop onto it, and the route between them draws itself. */
export default function TravelJournal(props: TemplateProps) {
  useFonts('Caveat:wght@500;600;700')
  const v = useProfileView(props)
  const { data } = v
  const still = props.compact
  const place = placeOf(v)
  const about = introOf(v, 130)
  const notes = [
    ...(v.show('projects') ? data.projects.map((x) => ({ title: x.title, text: x.outcome ?? x.role ?? null })) : []),
    ...(v.show('achievements') ? data.achievements.map((x) => ({ title: x.title, text: x.dateLabel || null })) : []),
    ...(v.show('services') ? data.services.map((x) => ({ title: x.name, text: null })) : []),
    ...(v.show('experience') ? data.experiences.map((x) => ({ title: x.title, text: x.company ?? null })) : []),
  ].slice(0, v.cover ? 2 : 3)
  return (
    <div className={cx(s.page, still && s.still)} style={v.style}>
      <header className={s.book}>
        <div className={s.head}>
          <div>
            <h1 style={fit(v.fullName, 6)}>{v.fullName}</h1>
            <p className={s.role}>{[v.designation, v.company].filter(Boolean).join(', ')}</p>
          </div>
          {place && (
            <p className={s.stamp} style={fit(place, 6)}>
              <Plane size={20} aria-hidden />
              <b>{place}</b>
            </p>
          )}
        </div>
        <div className={s.board}>
          <svg className={s.route} viewBox="0 0 400 440" preserveAspectRatio="none" fill="none" aria-hidden>
            <mask id="journal-route" maskUnits="userSpaceOnUse" x="0" y="-20" width="400" height="480">
              <path className={s.reveal} pathLength={1} d="M30 40C150 -30 330 10 372 120S250 250 210 270S20 300 60 410" />
            </mask>
            <path className={s.dots} mask="url(#journal-route)" d="M30 40C150 -30 330 10 372 120S250 250 210 270S20 300 60 410" />
          </svg>
          <figure className={cx(s.photo, s.first)} style={stagger(0)}>
            <Portrait v={v} className={s.portrait} />
            <figcaption>that’s me!</figcaption>
          </figure>
          {v.cover && (
            <figure className={s.photo} style={stagger(1)}>
              <FadeImg src={v.cover} alt="" />
              <figcaption>{place ?? 'on the way'}</figcaption>
            </figure>
          )}
          {notes.map((n, i) => (
            <div key={i} className={s.note} data-kind={i} style={stagger(i + (v.cover ? 2 : 1))}>
              <b>{n.title}</b>
              {n.text && <span>{n.text}</span>}
            </div>
          ))}
        </div>
        <div className={s.end}>
          {about && <p className={s.about}>{about}</p>}
          <QuickActions v={v} className={s.quick} itemClassName={s.action} iconSize={20} />
          {props.actions && <div className={s.actions}>{props.actions}</div>}
        </div>
      </header>
      <ProfileSections v={v} still={still} className={s.rest} />
    </div>
  )
}
