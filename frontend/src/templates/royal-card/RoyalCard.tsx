import type { CSSProperties } from 'react'
import type { TemplateProps } from '../types'
import { useProfileView } from '../kit/useProfileView'
import { ProfileSections } from '../kit/ProfileSections'
import { Portrait, QuickActions, cx } from '../kit/parts'
import { fit, highlights, placeOf, useFonts } from '../kit/premium'
import { useTilt } from '../kit/useTilt'
import s from './RoyalCard.module.scss'

const SUITS = {
  heart: 'M12 21C5 15.5 2 12 2 8a5.3 5.3 0 0 1 10-2.6A5.3 5.3 0 0 1 22 8c0 4-3 7.5-10 13z',
  diamond: 'M12 1 21 12 12 23 3 12z',
  spade: 'M12 1c5 5 9 8 9 12a4.5 4.5 0 0 1-7.8 3L15 22H9l1.8-6A4.5 4.5 0 0 1 3 13c0-4 4-7 9-12z',
}
const Suit = ({ kind, size }: { kind: keyof typeof SUITS; size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d={SUITS[kind]} />
  </svg>
)

/** Pro · Royal Card — you as a court card: the cards are dealt, yours turns over and your skills fan out. */
export default function RoyalCard(props: TemplateProps) {
  useFonts('Libre Caslon Display', 'Libre Caslon Text:wght@400;700')
  const v = useProfileView(props)
  const still = props.compact
  const tilt = useTilt<HTMLDivElement>(still)
  const fan = (v.show('skills') && v.mode.skills.length ? v.mode.skills.map((x) => x.name) : highlights(v).names).slice(0, 5)
  const index = (
    <>
      {v.initials.slice(0, 1)}
      <Suit kind="heart" size={26} />
    </>
  )
  return (
    <div className={cx(s.page, still && s.still)} style={v.style}>
      <header className={s.top}>
        <div className={s.table} ref={tilt}>
          <span className={s.pack} aria-hidden />
          <span className={s.pack} aria-hidden />
          <div className={s.card}>
            <span className={s.back} aria-hidden />
            <div className={s.front}>
              <span className={s.index} aria-hidden>
                {index}
              </span>
              <span className={s.index} aria-hidden>
                {index}
              </span>
              <div className={s.frame}>
                <Portrait v={v} className={s.photo} />
                <span aria-hidden>
                  <Portrait v={v} className={s.photo} alt="" />
                </span>
              </div>
              <h1 className={s.name} style={fit(v.fullName, 8)}>
                {v.fullName}
              </h1>
            </div>
          </div>
        </div>
        <div className={s.info}>
          <p className={s.role}>
            {v.designation}
            <span>{[v.company, placeOf(v)].filter(Boolean).join(', ')}</span>
          </p>
          {fan.length > 0 && (
            <ul className={s.fan}>
              {fan.map((name, i) => (
                <li key={i} style={{ '--at': i - (fan.length - 1) / 2, '--i': i } as CSSProperties}>
                  <Suit kind={i % 2 ? 'diamond' : 'spade'} size={18} />
                  <span style={{ fontSize: Math.max(10, Math.min(13.5, 112 / Math.max(...name.split(/\s+/).map((w) => w.length)))) }}>{name}</span>
                </li>
              ))}
            </ul>
          )}
          <div className={s.contact}>
            <QuickActions v={v} className={s.quick} itemClassName={s.action} showLabels={false} iconSize={20} />
            {props.actions && <div className={s.actions}>{props.actions}</div>}
          </div>
        </div>
      </header>
      <ProfileSections v={v} still={still} className={s.rest} />
    </div>
  )
}
