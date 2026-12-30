import { useEffect, useState, type CSSProperties } from 'react'
import type { TemplateProps } from '../types'
import { prefersReducedMotion } from '../../lib/motion'
import { useProfileView } from '../kit/useProfileView'
import { ProfileSections } from '../kit/ProfileSections'
import { Portrait, QuickActions, cx } from '../kit/parts'
import { fit, highlights, placeOf, useFonts } from '../kit/premium'
import s from './Vinyl.module.scss'

const TRACK_MS = 4200

/** Pro · Vinyl — the profile plays like a record: it spins, and the arm moves on to each track (what the person does). */
export default function Vinyl(props: TemplateProps) {
  useFonts('Space Grotesk:wght@500;600;700')
  const v = useProfileView(props)
  const still = props.compact
  const { title, names } = highlights(v)
  const tracks = names.slice(0, 5)
  const [track, setTrack] = useState(0)
  const [auto, setAuto] = useState(true)
  const playing = Math.min(track, Math.max(0, tracks.length - 1))

  useEffect(() => {
    if (still || !auto || tracks.length < 2 || prefersReducedMotion()) return
    const t = window.setInterval(() => setTrack((n) => (n + 1) % tracks.length), TRACK_MS)
    return () => window.clearInterval(t)
  }, [still, auto, tracks.length])

  const at = { '--at': tracks.length > 1 ? playing / (tracks.length - 1) : 0, '--played': (playing + 1) / Math.max(1, tracks.length) } as CSSProperties
  return (
    <div className={cx(s.page, still && s.still)} style={v.style}>
      <header className={s.player} style={at}>
        <div className={s.deck}>
          <p className={s.side}>
            <span>{v.mode.modeName}</span>
            <span>{placeOf(v)}</span>
          </p>
          <div className={s.plate}>
            <div className={s.record}>
              <span className={s.grooves} aria-hidden />
              <Portrait v={v} className={s.label} />
            </div>
            <span className={s.shine} aria-hidden />
            <svg className={s.arm} viewBox="0 0 120 236" fill="none" aria-hidden>
              <circle cx="92" cy="26" r="21" fill="#fff3e2" />
              <circle cx="92" cy="26" r="9" fill="var(--deep)" />
              <path d="M92 26 78 158 44 202" stroke="#fff3e2" strokeWidth="7" strokeLinejoin="round" />
              <rect x="28" y="192" width="26" height="34" rx="5" fill="#fff3e2" transform="rotate(38 41 209)" />
            </svg>
          </div>
        </div>
        <div className={s.controls}>
          <div className={s.title}>
            <h1 style={fit(v.fullName, 7)}>{v.fullName}</h1>
            <p>{[v.designation, v.company].filter(Boolean).join(', ')}</p>
          </div>
          {tracks.length > 0 && (
            <span className={s.bar} aria-hidden>
              <i />
            </span>
          )}
          <QuickActions v={v} className={s.quick} itemClassName={s.action} showLabels={false} iconSize={22} />
          <div className={s.sheet}>
            {tracks.length > 0 && (
              <ol className={s.tracks} aria-label={title}>
                {tracks.map((name, i) => (
                  <li key={i}>
                    <button
                      type="button"
                      aria-pressed={i === playing}
                      onClick={() => {
                        setTrack(i)
                        setAuto(false)
                      }}
                    >
                      <i>{String(i + 1).padStart(2, '0')}</i>
                      <span>{name}</span>
                      <span className={s.beat} aria-hidden>
                        <b />
                        <b />
                        <b />
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            )}
            {props.actions && <div className={s.actions}>{props.actions}</div>}
          </div>
        </div>
      </header>
      <ProfileSections v={v} still={still} className={s.rest} />
    </div>
  )
}
