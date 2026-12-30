import type { CSSProperties } from 'react'
import { stagger } from '../../lib/motion'
import { cx } from '../kit/parts'
import { fit, useFonts } from '../kit/premium'
import { ShopActions, ShopBody, ShopCta, ShopPhoto, ShopState, placeLine, shopItems, shopPhotos } from './ShopKit'
import { type BusinessTemplateProps, useBusinessView } from './shared'
import s from './JewelVault.module.scss'

const SPARKS = [[9, 14, 30], [86, 74, 38], [80, 8, 20], [4, 70, 18]] as const

/** Business · Jewel Vault — emerald and gold: a light travels round the ring and over the picture, and sparks go off. */
export default function JewelVault(props: BusinessTemplateProps) {
  useFonts('Cormorant Garamond:wght@500;600;700')
  const v = useBusinessView(props)
  const { b } = v
  const groups = b.productCategories.filter((c) => c.productCount > 0).slice(0, 5)
  const list = groups.length
    ? groups.map((c) => ({ id: c.id, name: c.name, note: `${c.productCount} ${c.productCount === 1 ? 'piece' : 'pieces'}` }))
    : shopItems(b).slice(0, 5).map((i) => ({ id: i.id, name: i.name, note: i.price }))
  return (
    <div className={cx(s.page, props.compact && s.still)} style={{ '--brand': '#d9b85a' } as CSSProperties}>
      <header className={s.top}>
        <div className={s.name}>
          <h1 style={fit(b.name, 6)}>{b.name}</h1>
          <p>{b.yearEstablished ? `${b.categoryName} since ${b.yearEstablished}` : placeLine(b)}</p>
        </div>
        <div className={s.vault}>
          <span className={s.ring} aria-hidden />
          <div className={s.picture}>
            <ShopPhoto src={shopPhotos(b)[0]} name={b.name} />
            <span aria-hidden />
          </div>
          {SPARKS.map(([x, y, size], i) => (
            <svg key={i} className={s.spark} style={{ ...stagger(i), left: `${x}%`, top: `${y}%`, width: size }} viewBox="0 0 24 24" aria-hidden>
              <path d="M12 0c.8 7.6 3.6 11.2 12 12-8.4.8-11.2 4.4-12 12-.8-7.6-3.6-11.2-12-12C8.4 11.2 11.2 7.6 12 0z" />
            </svg>
          ))}
        </div>
        <div className={s.info}>
          {list.length > 0 && (
            <ul className={s.list}>
              {list.map((x, i) => (
                <li key={x.id} style={stagger(i)}>
                  <span>{x.name}</span>
                  {x.note && <em>{x.note}</em>}
                </li>
              ))}
            </ul>
          )}
          <ShopState v={v} className={s.state} />
          <ShopActions v={v} className={s.quick} itemClassName={s.action} showLabels={false} iconSize={20} />
          <ShopCta v={v} className={s.cta} message="I would like to arrange a private viewing.">
            Ask for a private viewing
          </ShopCta>
        </div>
      </header>
      <ShopBody v={v} preview={props.preview} compact={props.compact} />
    </div>
  )
}
