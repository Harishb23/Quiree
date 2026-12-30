import type { CSSProperties } from 'react'
import { stagger } from '../../lib/motion'
import { cx } from '../kit/parts'
import { fit, useFonts } from '../kit/premium'
import { ShopActions, ShopBody, ShopCta, ShopState, brandOf, placeLine, shopItems } from './ShopKit'
import { type BusinessTemplateProps, useBusinessView } from './shared'
import s from './SlowBrew.module.scss'

/** Business · Slow Brew — for cafés and tea rooms: a large cup turns into place and the milk swirls into latte art. */
export default function SlowBrew(props: BusinessTemplateProps) {
  useFonts('Bricolage Grotesque:opsz,wght@12..96,500;12..96,600;12..96,800')
  const v = useBusinessView(props)
  const { b } = v
  const menu = shopItems(b).slice(0, 5)
  const orders = b.pickupAvailable || b.deliveryAvailable
  return (
    <div className={cx(s.page, props.compact && s.still)} style={{ '--brand': brandOf(b, '#d8452b') } as CSSProperties}>
      <header className={s.top}>
        <div className={s.stage}>
          <div className={s.sign}>
            <svg className={s.cup} viewBox="-215 -215 430 430" aria-hidden>
              <defs>
                <radialGradient id="brewCoffee">
                  <stop offset=".55" stopColor="#a9602c" />
                  <stop offset=".9" stopColor="#7b3d17" />
                  <stop offset="1" stopColor="#55260c" />
                </radialGradient>
              </defs>
              <circle r="205" fill="#fff6e8" />
              <circle r="188" fill="none" stroke="#ead5b5" strokeWidth="2" />
              <circle r="150" cy="12" cx="6" fill="rgba(90, 18, 6, 0.24)" />
              <path d="M-128 40q-74 26-80 66 2 22 28 14 34-12 78-34z" fill="#fff" />
              <circle r="142" fill="#fff" />
              <circle r="129" fill="url(#brewCoffee)" />
              <g transform="rotate(-22)" fill="#ffe9cc">
                {[
                  'M0 104C-10 76-96 66-92 6-70 30-30 46 0 50 30 46 70 30 92 6 96 66 10 76 0 104z',
                  'M0 60C-8 44-84 34-84-22-62 4-26 14 0 18 26 14 62 4 84-22 84 34 8 44 0 60z',
                  'M0 28C-8 12-66 2-64-52-46-26-20-16 0-12 20-16 46-26 64-52 66 2 8 12 0 28z',
                  'M0-4C-10-24-44-34-34-74-24-94-4-88 0-72 4-88 24-94 34-74 44-34 10-24 0-4z',
                ].map((d, i) => (
                  <path key={i} d={d} className={s.milk} style={stagger(i)} stroke={i ? '#a9602c' : 'none'} strokeWidth="5" />
                ))}
              </g>
              <path d="M-112-40A120 120 0 0 1-40-112" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".4" />
            </svg>
            <ShopState v={v} className={s.state} />
            <h1 style={fit(b.name, 5)}>{b.name}</h1>
            <p className={s.place}>{placeLine(b)}</p>
          </div>
        </div>
        <div className={s.menu}>
          {menu.length > 0 && (
            <ul>
              {menu.map((item, i) => (
                <li key={item.id} style={stagger(i)}>
                  <span>
                    {item.name}
                    {item.text && <small>{item.text}</small>}
                  </span>
                  {item.price && <b>{item.price}</b>}
                </li>
              ))}
            </ul>
          )}
          <ShopActions v={v} className={s.quick} itemClassName={s.action} showLabels={false} />
          <ShopCta v={v} className={s.cta} message={orders ? 'I would like to place an order.' : 'I have a question.'}>
            {orders ? (b.pickupAvailable ? 'Order for pickup' : 'Order now') : 'Send a message'}
          </ShopCta>
        </div>
      </header>
      <ShopBody v={v} preview={props.preview} compact={props.compact} />
    </div>
  )
}
