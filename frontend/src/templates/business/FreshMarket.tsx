import { useState, type CSSProperties } from 'react'
import { Plus, ShoppingBasket, X } from 'lucide-react'
import { stagger } from '../../lib/motion'
import { formatMoney } from '../../lib/format'
import { cx } from '../kit/parts'
import { fit, useFonts } from '../kit/premium'
import { ShopActions, ShopBody, ShopCta, ShopPhoto, ShopState, brandOf, placeLine, shopItems, shopPhotos } from './ShopKit'
import { type BusinessTemplateProps, useBusinessView } from './shared'
import s from './FreshMarket.module.scss'

/** Little pictures for goods without a photo of their own. */
const PICTURES: [RegExp, string][] = [
  [/tomato/i, '🍅'], [/mango/i, '🥭'], [/banana|plantain/i, '🍌'], [/carrot/i, '🥕'], [/coconut/i, '🥥'], [/spinach|greens|cabbage|lettuce|keerai/i, '🥬'],
  [/apple/i, '🍎'], [/orange|mandarin/i, '🍊'], [/lemon|lime/i, '🍋'], [/grape/i, '🍇'], [/melon/i, '🍉'], [/strawberr/i, '🍓'], [/potato/i, '🥔'],
  [/onion/i, '🧅'], [/garlic/i, '🧄'], [/brinjal|aubergine|eggplant/i, '🍆'], [/chil+i|pepper|capsicum/i, '🌶️'], [/corn|maize/i, '🌽'], [/cucumber/i, '🥒'],
  [/mushroom/i, '🍄'], [/milk|curd/i, '🥛'], [/egg/i, '🥚'], [/bread/i, '🍞'], [/rice/i, '🍚'], [/cheese|paneer/i, '🧀'], [/fish/i, '🐟'],
]
const pictureOf = (name: string) => PICTURES.find(([word]) => word.test(name))?.[1]

const STAR = Array.from({ length: 28 }, (_, n) => {
  const r = n % 2 ? 41 : 50
  const a = (n * Math.PI) / 14
  return `${n ? 'L' : 'M'}${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`
}).join('')

/**
 * Business · Fresh Market — products drop onto the counter. Tapping them makes a list with its total, which goes to the
 * shop as a WhatsApp message (nothing is ordered or paid here).
 */
export default function FreshMarket(props: BusinessTemplateProps) {
  useFonts('Baloo 2:wght@600;700;800')
  const v = useBusinessView(props)
  const { b } = v
  const goods = shopItems(b).slice(0, 9)
  const [basket, setBasket] = useState<Record<string, number>>({})
  const chosen = goods.filter((g) => basket[g.id])
  const count = chosen.reduce((sum, g) => sum + basket[g.id]!, 0)
  const total = chosen.reduce((sum, g) => sum + basket[g.id]! * (g.amount ?? 0), 0)
  const deal = [...b.offers].sort((x, y) => (y.discountPercent ?? 0) - (x.discountPercent ?? 0))[0]
  const order = `I would like to order:\n${chosen.map((g) => `${basket[g.id]} × ${g.name}`).join('\n')}`
  const soldOut = (id: string) => b.featuredProducts.some((p) => p.id === id && p.stock === 'OutOfStock')
  return (
    <div className={cx(s.page, props.compact && s.still)} style={{ '--brand': brandOf(b, '#1d7a32') } as CSSProperties}>
      <header className={s.top}>
        <div className={s.photo}>
          <ShopPhoto src={shopPhotos(b)[0]} name={b.name} />
          <svg className={s.wave} viewBox="0 0 390 60" preserveAspectRatio="none" aria-hidden>
            <path d="M0 34C60 0 110 6 170 28S300 52 390 14V61H0z" />
          </svg>
          {deal && (
            <p className={s.star}>
              <svg viewBox="0 0 100 100" aria-hidden>
                <path d={`${STAR}z`} />
              </svg>
              <span>
                {deal.discountPercent ? <b>{deal.discountPercent}%</b> : <b>Offer</b>}
                <small>{deal.title}</small>
              </span>
            </p>
          )}
        </div>
        <div className={s.info}>
          <h1 style={fit(b.name, 6)}>{b.name}</h1>
          <p className={s.place}>{placeLine(b)}</p>
          <ShopState v={v} className={s.state} />
          {goods.length > 0 && (
            <ul className={s.goods} aria-label="Tap to put on your list">
              {goods.map((g, i) => (
                <li key={g.id} style={stagger(i)} data-tone={i % 6}>
                  <button type="button" disabled={soldOut(g.id)} aria-label={`Add ${g.name}${g.price ? `, ${g.price}` : ''}`} onClick={() => setBasket((x) => ({ ...x, [g.id]: Math.min(99, (x[g.id] ?? 0) + 1) }))}>
                    <span className={s.pic}>{g.image ? <img src={g.image} alt="" loading="lazy" /> : pictureOf(g.name) ? <em aria-hidden>{pictureOf(g.name)}</em> : <b aria-hidden>{Array.from(g.name)[0]}</b>}</span>
                    <strong>{g.name}</strong>
                    <span>{soldOut(g.id) ? 'Sold out' : g.price}</span>
                    {!soldOut(g.id) && (
                      <i key={basket[g.id] ?? 0} data-on={!!basket[g.id] || undefined} aria-hidden>
                        {basket[g.id] ?? <Plus size={15} />}
                      </i>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
          <ShopActions v={v} className={s.quick} itemClassName={s.action} iconSize={20} max={4} />
          <div className={s.basket}>
            <span key={count} className={s.bump} aria-hidden>
              <ShoppingBasket size={28} />
            </span>
            <p aria-live="polite">
              {count > 0 ? (
                <>
                  {count} {count === 1 ? 'item' : 'items'}
                  {total > 0 && `, ${formatMoney(total, chosen[0]!.currency)}`}
                  <small>Goes to the shop on {b.whatsApp ? 'WhatsApp' : 'the form'}</small>
                </>
              ) : (
                <>
                  Your list
                  <small>{goods.length ? 'Tap what you need' : 'Tell us what you need'}</small>
                </>
              )}
            </p>
            {count > 0 && (
              <button type="button" className={s.clear} aria-label="Empty the list" onClick={() => setBasket({})}>
                <X size={18} aria-hidden />
              </button>
            )}
            <ShopCta v={v} className={s.cta} message={count ? order : 'I would like to order something.'}>
              {count ? 'Send' : 'Ask'}
            </ShopCta>
          </div>
        </div>
      </header>
      <ShopBody v={v} preview={props.preview} compact={props.compact} />
    </div>
  )
}
