import type { CSSProperties, ReactNode } from 'react'
import { stagger } from '../../lib/motion'
import { cx } from '../kit/parts'
import { fit, useFonts } from '../kit/premium'
import { ShopActions, ShopBody, ShopCta, ShopPhoto, ShopState, brandOf, placeLine, shopItems } from './ShopKit'
import { type BusinessTemplateProps, useBusinessView } from './shared'
import s from './TheUnboxing.module.scss'

/** Drawings for products that have no photo yet. */
const GADGETS: ReactNode[] = [
  <svg viewBox="0 0 150 160" key="0">
    <path d="M22 92V76a53 53 0 0 1 106 0v16" fill="none" stroke="#fff" strokeWidth="13" />
    <path d="M22 92V76a53 53 0 0 1 106 0v16" fill="none" stroke="#cdd5e1" strokeWidth="3" />
    <rect x="6" y="80" width="36" height="60" rx="17" fill="#fff" />
    <rect x="108" y="80" width="36" height="60" rx="17" fill="#fff" />
    <rect x="31" y="84" width="15" height="52" rx="7" fill="#1a2233" />
    <rect x="104" y="84" width="15" height="52" rx="7" fill="#1a2233" />
  </svg>,
  <svg viewBox="0 0 120 222" key="1">
    <g transform="rotate(9 60 111)">
      <rect x="12" y="10" width="96" height="198" rx="18" fill="#0b1220" />
      <rect x="17" y="15" width="86" height="188" rx="14" fill="#ff7a45" />
      <path d="M17 130q43-46 86 0v59q0 14-14 14H31q-14 0-14-14z" fill="#5b2bd9" />
      <path d="M17 158q43-34 86 0v31q0 14-14 14H31q-14 0-14-14z" fill="#1a0f52" />
      <circle cx="78" cy="78" r="17" fill="#ffc24a" />
      <rect x="45" y="22" width="30" height="8" rx="4" fill="#0b1220" />
    </g>
  </svg>,
  <svg viewBox="0 0 96 140" key="2">
    <g transform="rotate(-10 48 70)">
      <path d="M28 34 33 4h30l5 30zM28 106l5 30h30l5-30z" fill="#ffc24a" />
      <rect x="16" y="30" width="64" height="80" rx="19" fill="#0b1220" />
      <rect x="22" y="36" width="52" height="68" rx="14" fill="#16e0a3" />
      <path d="M29 76h9l5-15 9 26 6-11h10" fill="none" stroke="#062a20" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
    </g>
  </svg>,
]

/** Business · The Unboxing — for phone, electronics and gadget shops: the box opens and your products float out of it. */
export default function TheUnboxing(props: BusinessTemplateProps) {
  useFonts('Sora:wght@500;600;700;800')
  const v = useBusinessView(props)
  const { b } = v
  const goods = shopItems(b)
  const out = goods.filter((x) => x.kind === 'product').slice(0, 3)
  const more = goods.filter((x) => !out.includes(x)).slice(0, 3)
  return (
    <div className={cx(s.page, props.compact && s.still)} style={{ '--brand': brandOf(b, '#1657ff') } as CSSProperties}>
      <header className={s.top}>
        <div className={s.title}>
          <h1 style={fit(b.name, 4)}>{b.name}</h1>
          <p>{placeLine(b)}</p>
          <ShopState v={v} className={s.state} />
        </div>
        <div className={s.show}>
          <span className={s.disc} aria-hidden />
          <span className={s.inside} aria-hidden />
          {(out.length > 0 ? out : [null, null, null]).map((item, i, all) => (
            <div key={item?.id ?? i} className={s.thing} data-place={all.length === 1 ? 1 : i} style={stagger(i)}>
              {item ? (
                <button type="button" onClick={() => v.setOpenProduct(item.product!)}>
                  {item.image ? <ShopPhoto src={item.image} name={item.name} className={s.photo} /> : GADGETS[all.length === 1 ? 1 : i]}
                  <span className={s.tag}>
                    {item.name}
                    {item.price && <b>{item.price}</b>}
                  </span>
                </button>
              ) : (
                <span aria-hidden>{GADGETS[i]}</span>
              )}
            </div>
          ))}
          <div className={s.box} aria-hidden>
            <svg viewBox="0 0 354 184" preserveAspectRatio="none">
              <path className={s.lid} d="M40 46 0 82l54 26 24-24z" fill="#f4f6fa" />
              <path className={s.lid} d="M314 46l40 36-54 26-24-24z" fill="#f4f6fa" />
              <path d="M40 46h274l-12 126q-1 10-11 10H63q-10 0-11-10z" fill="#fff" />
              <path d="M40 46h274l-2 18H42z" fill="#dfe5ee" />
            </svg>
            <span style={fit(b.name, 4)}>{b.name}</span>
          </div>
        </div>
        <div className={s.info}>
          {more.length > 0 && (
            <ul className={s.more}>
              {more.map((item, i) => (
                <li key={item.id} style={stagger(i)}>
                  {item.name}
                  {item.price && <b>{item.price}</b>}
                </li>
              ))}
            </ul>
          )}
          <ShopActions v={v} className={s.quick} itemClassName={s.action} showLabels={false} />
          <ShopCta v={v} className={s.cta} message="I would like to ask about a product.">
            Ask about a product
          </ShopCta>
        </div>
      </header>
      <ShopBody v={v} preview={props.preview} compact={props.compact} />
    </div>
  )
}
