import type { CSSProperties } from 'react'
import { nowInZone } from '../../lib/business'
import { stagger } from '../../lib/motion'
import { cx } from '../kit/parts'
import { fit, useFonts } from '../kit/premium'
import { ShopActions, ShopBody, ShopCta, ShopState, hoursOn, placeLine, shopItems } from './ShopKit'
import { type BusinessTemplateProps, useBusinessView } from './shared'
import s from './BrassPlate.module.scss'

/** Business · Brass Plate — for lawyers, accountants and consultants: a heavy door with your name on polished brass. */
export default function BrassPlate(props: BusinessTemplateProps) {
  useFonts('Libre Caslon Display', 'Libre Caslon Text:wght@400;700')
  const v = useBusinessView(props)
  const { b } = v
  const fields = shopItems(b, 'service').slice(0, 4)
  const today = hoursOn(b, nowInZone(b.timeZone).date)
  return (
    <div className={cx(s.page, props.compact && s.still)} style={{ '--brand': '#e7c274' } as CSSProperties}>
      <header className={s.top}>
        <div className={s.door}>
          <div className={s.panel}>
            <svg className={s.knocker} viewBox="0 0 124 142" aria-hidden>
              <defs>
                <linearGradient id="brassMetal" x1="0" y1="0" x2="1" y2="1">
                  <stop stopColor="#fbe9b8" />
                  <stop offset=".45" stopColor="#c08d38" />
                  <stop offset=".7" stopColor="#f4d791" />
                  <stop offset="1" stopColor="#8a5e1c" />
                </linearGradient>
              </defs>
              <g className={s.ring}>
                <path d="M40 44C14 62 16 122 62 124s48-62 22-80" fill="none" stroke="url(#brassMetal)" strokeWidth="11" strokeLinecap="round" />
                <circle cx="62" cy="123" r="13" fill="url(#brassMetal)" />
              </g>
              <circle cx="62" cy="34" r="27" fill="url(#brassMetal)" />
              <circle cx="62" cy="34" r="19" fill="none" stroke="#7a5118" strokeWidth="1.5" />
              <path d="M53 41V27l9 8 9-8v14z" fill="#7a5118" />
            </svg>
          </div>
          <div className={s.panel}>
            <div className={cx(s.brass, s.name)}>
              {[0, 1, 2, 3].map((n) => (
                <i key={n} className={s.screw} aria-hidden />
              ))}
              <h1 style={fit(b.name, 6)}>{b.name}</h1>
              <p>{placeLine(b)}</p>
              {b.yearEstablished && <p>Since {b.yearEstablished}</p>}
            </div>
          </div>
        </div>
        <div className={s.side}>
          {(fields.length > 0 || today) && (
            <div className={s.panel}>
              {fields.length > 0 && (
                <ul className={s.fields}>
                  {fields.map((item, i) => (
                    <li key={item.id} style={stagger(i)}>
                      <button type="button" className={s.brass} onClick={() => v.enquireAbout(item.kind, item.id, `Enquiry about ${item.name}`)}>
                        {item.name}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {today && (
                <p className={cx(s.brass, s.slot)}>
                  <span>
                    Today {today.opens} to {today.closes}
                  </span>
                </p>
              )}
            </div>
          )}
          <ShopState v={v} className={s.state} />
          <ShopActions v={v} className={s.quick} itemClassName={s.action} showLabels={false} iconSize={23} />
          <ShopCta v={v} className={s.cta} message="I would like to ask for an appointment.">
            Ask for an appointment
          </ShopCta>
        </div>
      </header>
      <ShopBody v={v} preview={props.preview} compact={props.compact} />
    </div>
  )
}
