import type { CSSProperties } from 'react'
import { stagger } from '../../lib/motion'
import { cx } from '../kit/parts'
import { fit, useFonts } from '../kit/premium'
import { ShopActions, ShopBody, ShopCta, ShopPhoto, ShopState, brandOf, placeLine, shopItems, shopPhotos } from './ShopKit'
import { type BusinessTemplateProps, useBusinessView } from './shared'
import s from './InBloom.module.scss'

type Bloom = [x: number, y: number, size: number, petals: string, heart: string, turn?: number]
const FLOWERS: Bloom[] = [
  [60, 316, 1.15, '#ff5d8f', '#d92c68', 10],
  [330, 104, 1.05, '#ff8a4c', '#e4572e', 18],
  [110, 362, 0.62, '#ffb35c', '#f08a24'],
  [34, 252, 0.6, '#fff5f7', '#ffb1c6'],
  [348, 176, 0.6, '#fff5f7', '#ffb1c6'],
  [282, 58, 0.55, '#ff5d8f', '#d92c68'],
]
const LEAVES = [[64, 316, -70, 1], [70, 340, -128, 0.9], [48, 286, -20, 0.9], [320, 110, 60, 1], [318, 92, 18, 0.9], [336, 132, 110, 0.8]] as const
const PETALS = [[30, 60, 20], [362, 300, 70], [352, 400, -30], [22, 400, 50], [204, 14, 100]] as const

/** Business · In Bloom — for florists and gift shops: flowers open around the photo and a few petals drift down. */
export default function InBloom(props: BusinessTemplateProps) {
  useFonts('Gloock', 'Outfit:wght@500;600')
  const v = useBusinessView(props)
  const { b } = v
  const goods = shopItems(b).slice(0, 3)
  return (
    <div className={cx(s.page, props.compact && s.still)} style={{ '--brand': brandOf(b, '#c21f5c') } as CSSProperties}>
      <header className={s.top}>
        <div className={s.picture}>
          <ShopPhoto src={shopPhotos(b)[0]} name={b.name} className={s.photo} />
          <svg viewBox="0 0 390 430" aria-hidden>
            {LEAVES.map(([x, y, r, size], i) => (
              <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${size})`}>
                <g className={s.grow} style={stagger(i)}>
                  <path d="M0 0C-20-22-16-58 0-78 16-58 20-22 0 0z" fill="#2f7d55" />
                  <path d="M0 0V-70" stroke="#7fc79b" strokeWidth="1.8" />
                </g>
              </g>
            ))}
            {FLOWERS.map(([x, y, size, petals, heart, turn = 0], i) => (
              <g key={i} transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}>
                <g className={s.flower} style={stagger(i)}>
                  {Array.from({ length: 8 }, (_, k) => (
                    <path key={k} d="M0 0C-17-14-15-40 0-46 15-40 17-14 0 0z" fill={petals} stroke={heart} transform={`rotate(${k * 45})`} />
                  ))}
                  {Array.from({ length: 6 }, (_, k) => (
                    <path key={k} d="M0 0C-10-9-9-24 0-28 9-24 10-9 0 0z" fill={heart} transform={`rotate(${k * 60 + 20})`} />
                  ))}
                  <circle r="8" fill="#ffc83d" />
                  {Array.from({ length: 8 }, (_, k) => (
                    <circle key={k} cy="-10" r="1.8" fill="#a85a00" transform={`rotate(${k * 45})`} />
                  ))}
                </g>
              </g>
            ))}
            {PETALS.map(([x, y, r], i) => (
              <g key={i} className={s.petal} style={stagger(i)}>
                <path d="M0 0C-9-6-8-18 0-22 8-18 9-6 0 0z" fill="#ff5d8f" transform={`translate(${x} ${y}) rotate(${r})`} />
              </g>
            ))}
          </svg>
        </div>
        <div className={s.info}>
          <h1 style={fit(b.name, 5)}>{b.name}</h1>
          <p className={s.place}>{placeLine(b)}</p>
          <ShopState v={v} className={s.state} />
          {goods.length > 0 && (
            <ul className={s.goods}>
              {goods.map((item, i) => (
                <li key={item.id} style={stagger(i)}>
                  <button type="button" onClick={() => (item.product ? v.setOpenProduct(item.product) : v.enquireAbout(item.kind, item.id, `Enquiry about ${item.name}`))}>
                    <ShopPhoto src={item.image} name={item.name} className={s.thumb} />
                    <span>{item.name}</span>
                    {item.price && <b>{item.price}</b>}
                  </button>
                </li>
              ))}
            </ul>
          )}
          <ShopActions v={v} className={s.quick} itemClassName={s.action} showLabels={false} />
          <ShopCta v={v} className={s.cta} message="I would like to order something.">
            Order now
          </ShopCta>
        </div>
      </header>
      <ShopBody v={v} preview={props.preview} compact={props.compact} />
    </div>
  )
}
