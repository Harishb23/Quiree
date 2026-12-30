import type { CSSProperties } from 'react'
import { stagger } from '../../lib/motion'
import { initials } from '../../lib/format'
import { cx } from '../kit/parts'
import { fit, useFonts } from '../kit/premium'
import { ShopActions, ShopBody, ShopCta, ShopPhoto, ShopState, placeLine, shopItems } from './ShopKit'
import { type BusinessTemplateProps, useBusinessView } from './shared'
import s from './OpenRoad.module.scss'

const at = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180
  return [195 + Math.sin(a) * r, 156 - Math.cos(a) * r].map((n) => n.toFixed(1)) as [string, string]
}
const ARC = `M${at(-125, 112).join(' ')}A112 112 0 1 1 ${at(125, 112).join(' ')}`
const PAINT = ['#ff3d1f', '#4aa8ff', '#e8edf5', '#ffc233']

function Car({ color }: { color: string }) {
  return (
    <svg className={s.car} viewBox="0 0 70 32" aria-hidden>
      <path d="M3 21c0-6 5-7 12-8 6-7 13-10 22-10s14 4 19 10c7 1 11 3 11 9v2H3z" fill={color} />
      <path d="M20 12c4-4 9-6 14-6v6zM37 6c6 0 10 2 13 6H37z" fill="#10131a" />
      <circle cx="17" cy="24" r="6" fill="#05070b" stroke="#aab6cb" strokeWidth="2" />
      <circle cx="54" cy="24" r="6" fill="#05070b" stroke="#aab6cb" strokeWidth="2" />
    </svg>
  )
}

/** Business · Open Road — for car dealers, garages and rentals: the needle sweeps up to your rating and the road moves. */
export default function OpenRoad(props: BusinessTemplateProps) {
  useFonts('Chakra Petch:wght@500;600;700')
  const v = useBusinessView(props)
  const { b } = v
  const cars = shopItems(b).slice(0, 4)
  const rated = b.rating.count > 0
  const share = rated ? b.rating.average / 5 : 1
  return (
    <div className={cx(s.page, props.compact && s.still)} style={{ '--brand': '#ff8a1f' } as CSSProperties}>
      <header className={s.top}>
        <div className={s.title}>
          <h1 style={fit(b.name, 6)}>{b.name}</h1>
          <p>{placeLine(b)}</p>
          <ShopState v={v} className={s.state} rating={false} />
        </div>
        <div className={s.dash}>
          <span className={s.glow} aria-hidden />
          <svg viewBox="0 0 390 344" role={rated ? 'img' : undefined} aria-hidden={rated ? undefined : true} aria-label={rated ? `${b.rating.average.toFixed(1)} of 5 stars from ${b.rating.count} ${b.rating.count === 1 ? 'review' : 'reviews'}` : undefined}>
            <defs>
              <linearGradient id="roadTar" x1="0" y1="0" x2="0" y2="1">
                <stop stopColor="#343c4e" />
                <stop offset="1" stopColor="#171b25" />
              </linearGradient>
            </defs>
            <path d="M-900 206H0L60 176 120 194 180 168 250 196 320 172 390 204H1300V344H-900z" fill="#0b0e14" />
            <path d="M183 206h24L420 344H-30z" fill="url(#roadTar)" />
            <g className={s.lines} fill="#ffd9a8">
              {[0, 1, 2, 3].map((n) => (
                <path key={n} d="M-1.5 0h3l1 8h-5z" style={stagger(n)} />
              ))}
            </g>
            <circle cx="195" cy="156" r="139" fill="#0b0e14" stroke="#4a556c" strokeWidth="3" />
            <circle cx="195" cy="156" r="131" fill="#141924" />
            <path d={ARC} fill="none" stroke="#2b3345" strokeWidth="13" strokeLinecap="round" />
            <path className={s.arc} d={ARC} pathLength={1} fill="none" stroke="#ff6b0a" strokeWidth="13" strokeLinecap="round" style={{ '--share': share } as CSSProperties} />
            {Array.from({ length: 11 }, (_, k) => (
              <path key={k} d={`M${at(k * 25 - 125, 97).join(' ')}L${at(k * 25 - 125, 85).join(' ')}`} stroke="#fff" strokeWidth={k % 2 ? 1.5 : 3} />
            ))}
            {rated &&
              [0, 1, 2, 3, 4, 5].map((n) => {
                const [x, y] = at(n * 50 - 125, 69)
                return (
                  <text key={n} x={x} y={Number(y) + 6} textAnchor="middle" fill="#fff" fontWeight="600" fontSize="19">
                    {n}
                  </text>
                )
              })}
            <path className={s.needle} style={{ '--to': `${share * 250 - 125}deg` } as CSSProperties} d="M186 156 195 52l9 104z" fill="#ff3d1f" />
            <circle cx="195" cy="156" r="15" fill="#fff" />
            <circle cx="195" cy="156" r="7" fill="#141924" />
            <text x="195" y="222" textAnchor="middle" fill="#fff" fontWeight="700" fontSize="42">
              {rated ? b.rating.average.toFixed(1) : initials(b.name)}
            </text>
            <text x="195" y="243" textAnchor="middle" fill="#aab6cb" fontWeight="500" fontSize="14.5">
              {rated ? `from ${b.rating.count} ${b.rating.count === 1 ? 'review' : 'reviews'}` : b.yearEstablished ? `since ${b.yearEstablished}` : ''}
            </text>
          </svg>
        </div>
        <div className={s.info}>
          {cars.length > 0 && (
            <ul className={s.cars}>
              {cars.map((item, i) => (
                <li key={item.id} style={stagger(i)}>
                  <button type="button" onClick={() => (item.product ? v.setOpenProduct(item.product) : v.enquireAbout(item.kind, item.id, `Enquiry about ${item.name}`))}>
                    {item.image ? <ShopPhoto src={item.image} name={item.name} className={s.picture} /> : <Car color={PAINT[i]!} />}
                    <span>
                      {item.name}
                      {item.text && <small>{item.text}</small>}
                    </span>
                    {item.price && <b>{item.price}</b>}
                  </button>
                </li>
              ))}
            </ul>
          )}
          <ShopCta v={v} className={s.cta} message={b.featuredProducts.length ? 'I would like to ask for a test drive.' : 'I would like to ask for a time.'}>
            {b.featuredProducts.length ? 'Ask for a test drive' : 'Ask for a time'}
          </ShopCta>
          <ShopActions v={v} className={s.quick} itemClassName={s.action} showLabels={false} iconSize={21} />
        </div>
      </header>
      <ShopBody v={v} preview={props.preview} compact={props.compact} />
    </div>
  )
}
