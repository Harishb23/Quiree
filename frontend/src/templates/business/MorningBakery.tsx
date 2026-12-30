import type { CSSProperties } from 'react'
import { stagger } from '../../lib/motion'
import { cx } from '../kit/parts'
import { fit, useFonts } from '../kit/premium'
import { ShopActions, ShopBody, ShopCta, ShopPhoto, ShopState, brandOf, placeLine, shopItems, shopPhotos } from './ShopKit'
import { type BusinessTemplateProps, useBusinessView } from './shared'
import s from './MorningBakery.module.scss'

/** Business · Morning Bakery — a shop window: the awning rolls down, steam rises and the sign turns to "Open". */
export default function MorningBakery(props: BusinessTemplateProps) {
  useFonts('Fraunces:opsz,wght@9..144,600;9..144,700')
  const v = useBusinessView(props)
  const { b } = v
  const menu = shopItems(b).slice(0, 5)
  const photo = shopPhotos(b)[0]
  const orders = b.pickupAvailable || b.deliveryAvailable
  return (
    <div className={cx(s.page, props.compact && s.still)} style={{ '--brand': brandOf(b, '#b4511c') } as CSSProperties}>
      <header className={s.top}>
        <svg className={s.awning} viewBox="0 0 390 92" preserveAspectRatio="none" aria-hidden>
          {Array.from({ length: 10 }, (_, n) => (
            <path key={n} d={`M${n * 39} 0h39v70a19.5 19.5 0 0 1-39 0z`} fill={n % 2 ? '#fff8ea' : 'var(--brand)'} />
          ))}
        </svg>
        <div className={s.window}>
          <ShopPhoto src={photo} name={b.name} className={s.photo} />
          <span className={s.glass} aria-hidden />
          {photo && (
            <svg className={s.steam} viewBox="0 0 120 120" fill="none" aria-hidden>
              {[28, 60, 92].map((x, i) => (
                <path key={x} d={`M${x} 112c-14-16 14-28 0-46s14-30 0-48`} style={stagger(i)} />
              ))}
            </svg>
          )}
          {v.open && (
            <span className={s.sign} data-open={v.open.isOpen || undefined}>
              <b>{v.open.isOpen ? 'Open' : 'Closed'}</b>
            </span>
          )}
        </div>
        <div className={s.info}>
          <h1 style={fit(b.name, 6)}>{b.name}</h1>
          <p className={s.place}>{placeLine(b)}</p>
          <ShopState v={v} className={s.state} />
          {menu.length > 0 && (
            <div className={s.menu}>
              <p>From our counter</p>
              <ul>
                {menu.map((item, i) => (
                  <li key={item.id} style={stagger(i)}>
                    <span>{item.name}</span>
                    <i aria-hidden />
                    {item.price && <b>{item.price}</b>}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <ShopActions v={v} className={s.quick} itemClassName={s.action} />
          <ShopCta v={v} className={s.cta} message={orders ? 'I would like to place an order.' : 'I have a question.'}>
            {orders ? (b.deliveryAvailable ? 'Order now' : 'Order for pickup') : 'Send a message'}
          </ShopCta>
        </div>
      </header>
      <ShopBody v={v} preview={props.preview} compact={props.compact} />
    </div>
  )
}
