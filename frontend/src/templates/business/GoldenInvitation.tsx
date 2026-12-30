import type { CSSProperties } from 'react'
import { stagger } from '../../lib/motion'
import { cx } from '../kit/parts'
import { fit, useFonts } from '../kit/premium'
import { ShopActions, ShopBody, ShopCta, ShopPhoto, ShopState, placeLine, shopItems, shopPhotos } from './ShopKit'
import { type BusinessTemplateProps, useBusinessView } from './shared'
import s from './GoldenInvitation.module.scss'

const ARCH = 'M10 300V120C10 104 22 100 26 88 32 66 52 62 62 48 74 32 98 30 114 8c16 22 40 24 52 40 10 14 30 18 36 40 4 12 16 16 16 32v180z'
const RINGS = [238, 196, 152].map((r, q) => ({ r, q, count: 24 - q * 4 }))

function Garland({ x, count, i }: { x: number; count: number; i: number }) {
  return (
    <g className={s.garland} style={{ '--i': i, transformOrigin: `${x}px 0` } as CSSProperties}>
      {Array.from({ length: count }, (_, k) => {
        const light = k % 3 === 2
        return (
          <g key={k}>
            <circle cx={x + (k % 2 ? 1.5 : -1.5)} cy={8 + k * 13} r="9.5" fill={light ? '#ffd23e' : '#ff8a00'} stroke={light ? '#e09a00' : '#d65f00'} strokeWidth="1.5" />
            <circle cx={x} cy={8 + k * 13} r="4" fill={light ? '#ffe98f' : '#ffb347'} />
          </g>
        )
      })}
      <path d={`M${x - 9} ${8 + count * 13}q9 26 9 26t9-26z`} fill="#2f8f4e" />
    </g>
  )
}

/** Business · Golden Invitation — for wedding planners, halls and decorators: a turning mandala, garlands and an invitation. */
export default function GoldenInvitation(props: BusinessTemplateProps) {
  useFonts('Rozha One', 'Mukta:wght@500;600')
  const v = useBusinessView(props)
  const { b } = v
  const packages = shopItems(b, 'service').slice(0, 4)
  return (
    <div className={cx(s.page, props.compact && s.still)} style={{ '--brand': '#ffd36b' } as CSSProperties}>
      <header className={s.top}>
        <div className={s.gate}>
          <svg className={s.mandala} viewBox="-250 -250 500 500" fill="none" stroke="#ffc75a" strokeWidth="1.5" aria-hidden>
            {RINGS.map(({ r, q, count }) => (
              <g key={r}>
                <circle r={r - 2 + (q === 0 ? 7 : 0)} />
                {Array.from({ length: count }, (_, k) => (
                  <g key={k} transform={`rotate(${(k * 360) / count})`}>
                    <path d={`M0 ${-r}C${q - 17} ${16 - r} ${q - 15} ${34 - r} 0 ${44 - r} ${15 - q} ${34 - r} ${17 - q} ${16 - r} 0 ${-r}z`} fill={q === 1 ? 'rgba(255, 199, 90, 0.19)' : 'none'} />
                    <circle cy={54 - r} r="2.5" fill="#ffc75a" transform={`rotate(${180 / count})`} />
                  </g>
                ))}
              </g>
            ))}
          </svg>
          <div className={s.arch}>
            <ShopPhoto src={shopPhotos(b)[0]} name={b.name} className={s.photo} />
            <svg viewBox="0 0 228 306" fill="none" aria-hidden>
              <path d={ARCH} stroke="#7a3b00" strokeWidth="11" />
              <path d={ARCH} stroke="#ffd36b" strokeWidth="7" />
              <path d="M0 302h228" stroke="#ffd36b" strokeWidth="8" />
            </svg>
          </div>
          <svg className={s.garlands} viewBox="0 0 390 260" aria-hidden>
            {[
              [16, 15],
              [46, 10],
              [76, 5],
              [314, 5],
              [344, 10],
              [374, 15],
            ].map(([x, count], i) => (
              <Garland key={x} x={x!} count={count!} i={i} />
            ))}
            <path d="M-1000 3h2400" stroke="#2f8f4e" strokeWidth="8" />
          </svg>
        </div>
        <div className={s.info}>
          <h1 style={fit(b.name, 6)}>{b.name}</h1>
          <p className={s.place}>{placeLine(b)}</p>
          <ShopState v={v} className={s.state} />
          {packages.length > 0 && (
            <ul className={s.card}>
              {packages.map((item, i) => (
                <li key={item.id} style={stagger(i)}>
                  <span>{item.name}</span>
                  {item.price && <b>{item.price}</b>}
                </li>
              ))}
            </ul>
          )}
          <ShopCta v={v} className={s.cta} message="I would like to plan an event with you.">
            Plan my event
          </ShopCta>
          <ShopActions v={v} className={s.quick} itemClassName={s.action} showLabels={false} iconSize={21} />
        </div>
      </header>
      <ShopBody v={v} preview={props.preview} compact={props.compact} />
    </div>
  )
}
