import { useState, type CSSProperties } from 'react'
import type { TemplateProps } from '../types'
import { useProfileView } from '../kit/useProfileView'
import { ProfileSections } from '../kit/ProfileSections'
import { Portrait, QuickActions, cx } from '../kit/parts'
import { fit, placeOf, useFonts, workingSince } from '../kit/premium'
import s from './GrandTimepiece.module.scss'

/** Where the hands stand. A picture of the design shows ten past ten, as watches in a shop window do. */
function handsAt(still?: boolean): CSSProperties {
  const now = still ? new Date(2026, 0, 1, 10, 9, 36) : new Date()
  const sec = now.getSeconds()
  const min = now.getMinutes() + sec / 60
  const hour = (now.getHours() % 12) + min / 60
  return { '--h': `${hour * 30}deg`, '--m': `${min * 6}deg`, '--s': `${sec * 6}deg` } as CSSProperties
}

/** Pro · Grand Timepiece — a watch with the real time on it; the small dials count years, projects and skills. */
export default function GrandTimepiece(props: TemplateProps) {
  useFonts('Bodoni Moda:opsz,wght@6..96,400;6..96,500', 'Jost:wght@400;500')
  const v = useProfileView(props)
  const still = props.compact
  const [hands] = useState(() => handsAt(still))
  const since = workingSince(v)
  const years = since ? new Date().getFullYear() - since : 0
  const made = v.show('projects') ? v.data.projects.length : 0
  const skills = v.show('skills') ? v.mode.skills.length : 0
  const dials = [
    { count: years, label: years === 1 ? 'year of experience' : 'years of experience' },
    { count: made, label: made === 1 ? 'project' : 'projects' },
    { count: skills, label: skills === 1 ? 'skill' : 'skills' },
  ].filter((d) => d.count > 0)
  const maker = v.fullName.trim().split(/\s+/).pop()!
  return (
    <div className={cx(s.page, still && s.still)} style={v.style}>
      <header className={s.top}>
        <div className={s.watch} style={hands}>
          <span className={s.strap} aria-hidden />
          <span className={s.crown} aria-hidden />
          <span className={s.steel} aria-hidden />
          <svg className={s.dial} viewBox="-157 -157 314 314" aria-hidden>
            <defs>
              <radialGradient id="watchDial">
                <stop stopColor="color-mix(in srgb, var(--main) 78%, #fff)" />
                <stop offset="0.7" stopColor="var(--main)" />
                <stop offset="1" stopColor="color-mix(in srgb, var(--main) 48%, #000)" />
              </radialGradient>
            </defs>
            <circle r="157" fill="#0b0d0e" />
            <circle r="151" fill="url(#watchDial)" />
            {Array.from({ length: 60 }, (_, k) => (
              <path key={k} d={`M0-147V${k % 5 ? -141 : -138}`} stroke="#f4e2ba" strokeWidth={k % 5 ? 1 : 2} transform={`rotate(${k * 6})`} />
            ))}
            {Array.from({ length: 12 }, (_, k) => k !== 6 && <path key={k} d={`M-3.5-130h7l-1.5 ${k % 3 ? 24 : 32}h-4z`} fill="#f4e2ba" transform={`rotate(${k * 30})`} />)}
            <text y="-62" textAnchor="middle" fill="#fff" className={s.maker} style={{ fontSize: Math.min(21, 170 / maker.length) }}>
              {maker}
            </text>
            <text y="-45" textAnchor="middle" fill="#e4eee9" fontSize="11.5">
              {[placeOf(v)?.slice(0, 18), since && `since ${since}`].filter(Boolean).join(', ')}
            </text>
          </svg>
          <Portrait v={v} className={s.photo} />
          <svg className={s.dial} viewBox="-157 -157 314 314" aria-hidden>
            <path className={s.hour} d="M-5 16-3-78 0-86 3-78 5 16z" fill="#fbf3dc" />
            <path className={s.minute} d="M-4 20-2.5-122 0-130 2.5-122 4 20z" fill="#fbf3dc" />
            <path className={s.second} d="M0 34V-138" stroke="var(--hand)" strokeWidth="1.8" />
            <circle r="6.5" fill="#d9b56b" />
          </svg>
          <span className={s.glass} aria-hidden />
        </div>
        <div className={s.info}>
          <h1 style={fit(v.fullName, 6)}>{v.fullName}</h1>
          <p className={s.role}>{[v.designation, v.company].filter(Boolean).join(', ')}</p>
          {dials.length > 0 && (
            <ul className={s.dials}>
              {dials.map((d, i) => (
                <li key={d.label}>
                  <svg viewBox="-46 -46 92 92" aria-hidden>
                    <circle r="44" fill="color-mix(in srgb, var(--main) 92%, #000)" stroke="#d9b56b" strokeWidth="1.5" />
                    {Array.from({ length: 24 }, (_, k) => (
                      <path key={k} d="M0-40V-36" stroke="#f4e2ba" transform={`rotate(${k * 15})`} />
                    ))}
                    <path className={s.needle} d="M-2-17 0-34 2-17z" fill="var(--hand)" style={{ '--to': `${Math.min(330, d.count * 15)}deg`, '--i': i } as CSSProperties} />
                    <circle r="17" fill="color-mix(in srgb, var(--main) 55%, #000)" />
                  </svg>
                  <b>{d.count}</b>
                  <span>{d.label}</span>
                </li>
              ))}
            </ul>
          )}
          <QuickActions v={v} className={s.quick} itemClassName={s.action} showLabels={false} iconSize={21} />
          {props.actions && <div className={s.actions}>{props.actions}</div>}
        </div>
      </header>
      <ProfileSections v={v} still={still} className={s.rest} />
    </div>
  )
}
