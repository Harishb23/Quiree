import type { CSSProperties } from 'react'
import { stagger } from '../../lib/motion'
import { cx } from '../kit/parts'
import { fit, useFonts } from '../kit/premium'
import { ShopActions, ShopBody, ShopCta, ShopPhoto, ShopState, placeLine, shopItems, shopPhotos } from './ShopKit'
import { type BusinessTemplateProps, useBusinessView } from './shared'
import s from './GrandHotel.module.scss'

const on = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180
  return `${(195 + Math.sin(a) * r).toFixed(1)} ${(170 - Math.cos(a) * r).toFixed(1)}`
}

/** Business · Grand Hotel — a golden lift: the needle turns, the doors slide open to the photo, rooms hang as key tags. */
export default function GrandHotel(props: BusinessTemplateProps) {
  useFonts('Limelight', 'Jost:wght@400;500')
  const v = useBusinessView(props)
  const { b } = v
  const rooms = shopItems(b, 'service').slice(0, 3)
  // With reviews the needle shows the average, otherwise it stops in the middle.
  const floor = b.rating.count > 0 ? b.rating.average : 3
  return (
    <div className={cx(s.page, props.compact && s.still)} style={{ '--brand': '#e3bb66' } as CSSProperties}>
      <header className={s.top}>
        <div className={s.lift}>
          <div className={s.doorway}>
            <ShopPhoto src={shopPhotos(b)[0]} name={b.name} className={s.photo} />
            {[0, 1].map((side) => (
              <i key={side} className={s.door} aria-hidden>
                <svg viewBox="0 0 62 290" preserveAspectRatio="none" fill="none" stroke="#6d4a12" strokeWidth="1.8">
                  {[0, 1, 2, 3, 4].map((k) => (
                    <path key={k} d={`M31 ${k * 58 + 4}l27 25-27 25-27-25zM31 ${k * 58 + 16}l14 13-14 13-14-13z`} />
                  ))}
                </svg>
              </i>
            ))}
          </div>
          <svg viewBox="0 0 390 496" fill="none" stroke="#e3bb66" aria-hidden>
            <g strokeWidth="1.5">
              {Array.from({ length: 19 }, (_, k) => (
                <path key={k} className={s.ray} style={stagger(Math.abs(k - 9))} d={`M${on(k * 10 - 90, 112)}L${on(k * 10 - 90, k % 2 ? 146 : 164)}`} />
              ))}
            </g>
            <path d="M87 172a108 108 0 0 1 216 0z" fill="#132755" strokeWidth="3" />
            <path d="M107 172a88 88 0 0 1 176 0" />
            {[1, 2, 3, 4, 5].map((n) => {
              const [x, y] = on(-102 + n * 34, 74).split(' ')
              return (
                <text key={n} x={x} y={Number(y) + 7} textAnchor="middle" fill="#f4e3bd" stroke="none" fontSize="19">
                  {n}
                </text>
              )
            })}
            <path className={s.needle} style={{ '--to': `${-102 + floor * 34}deg` } as CSSProperties} d="M190 170l5-68 5 68z" fill="#e3bb66" stroke="none" />
            <circle cx="195" cy="170" r="8" fill="#e3bb66" stroke="none" />
            <path d="M64 484V178h262v306M52 484V190M338 484V190M40 484V206M350 484V206" strokeWidth="3" />
            <path d="M28 484h334" strokeWidth="5" />
            <path d="M20 30h40M20 30v40M370 30h-40M370 30v40M28 38h24M28 38v24M362 38h-24M362 38v24" strokeWidth="2" />
          </svg>
        </div>
        <div className={s.info}>
          <h1 style={fit(b.name, 6)}>{b.name}</h1>
          <p className={s.place}>{placeLine(b)}</p>
          <ShopState v={v} className={s.state} />
          {rooms.length > 0 && (
            <ul className={s.keys}>
              {rooms.map((item, i) => (
                <li key={item.id} style={stagger(i)}>
                  <button type="button" onClick={() => v.enquireAbout(item.kind, item.id, `Enquiry about ${item.name}`)}>
                    {item.name}
                    {item.price && <b>{item.price}</b>}
                  </button>
                </li>
              ))}
            </ul>
          )}
          <ShopCta v={v} className={s.cta} message="I would like to ask for a room.">
            Ask for a room
          </ShopCta>
          <ShopActions v={v} className={s.quick} itemClassName={s.action} showLabels={false} iconSize={21} />
        </div>
      </header>
      <ShopBody v={v} preview={props.preview} compact={props.compact} />
    </div>
  )
}
