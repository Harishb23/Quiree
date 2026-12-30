import { useEffect, useState, type CSSProperties } from 'react'
import { prefersReducedMotion } from '../../lib/motion'
import { cx } from '../kit/parts'
import { fit, useFonts } from '../kit/premium'
import { ShopActions, ShopBody, ShopCta, ShopPhoto, ShopState, brandOf, placeLine, shopItems, shopPhotos } from './ShopKit'
import { type BusinessTemplateProps, useBusinessView } from './shared'
import s from './Lookbook.module.scss'

const LOOK_MS = 5000
/** Where the dot of each look sits, in percent of the picture. */
const DOTS = [[34, 52], [62, 46], [44, 60], [66, 58], [36, 44]] as const

/** Business · Lookbook — the shop's own pictures glide past full size; a tap on the dot shows what it is and the price. */
export default function Lookbook(props: BusinessTemplateProps) {
  useFonts('Syne:wght@600;700;800')
  const v = useBusinessView(props)
  const { b } = v
  const still = props.compact
  const items = shopItems(b)
  const withPhoto = items.filter((i) => i.image)
  const looks = shopPhotos(b)
    .slice(0, DOTS.length)
    .map((src) => ({ src, item: withPhoto.find((i) => i.image === src) ?? null }))
  const [look, setLook] = useState(0)
  const [auto, setAuto] = useState(true)
  const [open, setOpen] = useState(true)

  useEffect(() => {
    if (still || !auto || looks.length < 2 || prefersReducedMotion()) return
    const t = window.setInterval(() => setLook((n) => (n + 1) % looks.length), LOOK_MS)
    return () => window.clearInterval(t)
  }, [still, auto, looks.length])

  const pick = (i: number) => {
    setAuto(false)
    setOpen(true)
    setLook(i)
  }
  return (
    <div className={cx(s.page, still && s.still)} style={{ '--brand': brandOf(b, '#1b1614') } as CSSProperties}>
      <header className={s.top}>
        <div className={s.stage}>
          {looks.length === 0 && <ShopPhoto src={null} name={b.name} className={s.empty} />}
          {looks.map((l, i) => (
            <div key={l.src} className={s.look} data-on={i === look || undefined} inert={i !== look}>
              <ShopPhoto src={l.src} name={b.name} />
              {l.item && (
                <div className={s.spot} style={{ left: `${DOTS[i]![0]}%`, top: `${DOTS[i]![1]}%` }}>
                  <button
                    type="button"
                    aria-label={`Show ${l.item.name}`}
                    aria-expanded={open}
                    onClick={() => {
                      setAuto(false)
                      setOpen((o) => !o)
                    }}
                  />
                  <p data-open={open || undefined} data-side={DOTS[i]![0] > 50 ? 'left' : 'right'}>
                    {l.item.name}
                    {l.item.price && <b>{l.item.price}</b>}
                  </p>
                </div>
              )}
            </div>
          ))}
          <h1 style={fit(b.name)}>{b.name}</h1>
          <p className={s.tag}>{b.yearEstablished ? `Since ${b.yearEstablished}` : b.categoryName}</p>
          <div className={s.caption}>
            <p>{placeLine(b)}</p>
            {looks.length > 1 && (
              <div className={s.pager}>
                {looks.map((l, i) => (
                  <button key={l.src} type="button" aria-label={`Picture ${i + 1}`} aria-pressed={i === look} onClick={() => pick(i)}>
                    <i />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className={s.side}>
          {items.length > 0 && (
            <ul className={s.cards} aria-label="From the collection">
              {items.slice(0, 6).map((item) => (
                <li key={item.id}>
                  <button type="button" onClick={() => (item.product ? v.setOpenProduct(item.product) : v.enquireAbout('service', item.id, `Enquiry about ${item.name}`))}>
                    <ShopPhoto src={item.image} name={item.name} />
                    <span>
                      <b>{item.name}</b>
                      {item.price}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className={s.bottom}>
            <ShopState v={v} />
            <div className={s.bar}>
              <ShopCta v={v} className={s.cta} message="I would like to see the collection.">
                Ask about a look
              </ShopCta>
              <ShopActions v={v} className={s.quick} itemClassName={s.action} showLabels={false} iconSize={21} />
            </div>
          </div>
        </div>
      </header>
      <ShopBody v={v} preview={props.preview} compact={props.compact} />
    </div>
  )
}
