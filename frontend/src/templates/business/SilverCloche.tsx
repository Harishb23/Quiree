import type { CSSProperties } from 'react'
import { stagger } from '../../lib/motion'
import { cx } from '../kit/parts'
import { fit, useFonts } from '../kit/premium'
import { ShopActions, ShopBody, ShopCta, ShopPhoto, ShopState, placeLine, shopItems, shopPhotos } from './ShopKit'
import { type BusinessTemplateProps, useBusinessView } from './shared'
import s from './SilverCloche.module.scss'

/** Business · Silver Cloche — fine dining: the silver cover lifts off the plate, steam rises and the menu appears. */
export default function SilverCloche(props: BusinessTemplateProps) {
  useFonts('Italiana', 'Jost:wght@400;500')
  const v = useBusinessView(props)
  const { b } = v
  const menu = shopItems(b).slice(0, 4)
  return (
    <div className={cx(s.page, props.compact && s.still)} style={{ '--brand': '#e9c47d' } as CSSProperties}>
      <header className={s.top}>
        <div className={s.table}>
          <div className={s.plate}>
            <ShopPhoto src={shopPhotos(b)[0]} name={b.name} className={s.photo} />
          </div>
          <svg className={s.steam} viewBox="0 0 150 120" fill="none" aria-hidden>
            {[40, 78, 112].map((x, i) => (
              <path key={x} d={`M${x} 110q${i % 2 ? 22 : -22}-28 0-54t0-50`} style={stagger(i)} />
            ))}
          </svg>
          <svg className={s.cloche} viewBox="0 0 322 210" aria-hidden>
            <defs>
              <linearGradient id="clocheSilver" x1="0" y1="0" x2="1" y2=".25">
                <stop stopColor="#8f969d" />
                <stop offset=".2" stopColor="#fdfefe" />
                <stop offset=".38" stopColor="#aab1b8" />
                <stop offset=".62" stopColor="#e9edf0" />
                <stop offset=".8" stopColor="#7c848c" />
                <stop offset="1" stopColor="#c9ced3" />
              </linearGradient>
            </defs>
            <circle cx="161" cy="22" r="13" fill="url(#clocheSilver)" />
            <path d="M154 32h14v14h-14z" fill="#8f969d" />
            <path d="M26 184C26 92 84 44 161 44s135 48 135 140z" fill="url(#clocheSilver)" />
            <path d="M62 170c4-54 30-88 66-102" stroke="#fff" strokeWidth="11" fill="none" strokeLinecap="round" opacity=".75" />
            <rect x="10" y="182" width="302" height="15" rx="7.5" fill="url(#clocheSilver)" />
          </svg>
        </div>
        <div className={s.info}>
          <h1 style={fit(b.name, 6)}>{b.name}</h1>
          <p className={s.place}>{placeLine(b)}</p>
          <ShopState v={v} className={s.state} />
          {menu.length > 0 && (
            <ul className={s.menu}>
              {menu.map((item, i) => (
                <li key={item.id} style={stagger(i)}>
                  <span>{item.name}</span>
                  {item.price && <b>{item.price}</b>}
                </li>
              ))}
            </ul>
          )}
          <ShopCta v={v} className={s.cta} message="I would like to ask for a table.">
            Ask for a table
          </ShopCta>
          <ShopActions v={v} className={s.quick} itemClassName={s.action} showLabels={false} iconSize={21} />
        </div>
      </header>
      <ShopBody v={v} preview={props.preview} compact={props.compact} />
    </div>
  )
}
