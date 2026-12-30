import { useId, useState, type CSSProperties } from 'react'
import { cx } from '../kit/parts'
import { fit, useFonts } from '../kit/premium'
import { ShopActions, ShopBody, ShopCta, ShopState, brandOf, placeLine, shopItems } from './ShopKit'
import { type BusinessTemplateProps, useBusinessView } from './shared'
import s from './DreamHome.module.scss'

const WALLS = [['#bfe3f7', '#e5553a', '#fff1e2'], ['#d8d2ff', '#2b2347', '#ffd9bd'], ['#ffe0c2', '#3f7d5b', '#fffaf2']] as const

/** For an entry without a picture. */
function LittleHouse({ n }: { n: number }) {
  const [sky, roof, wall] = WALLS[n % WALLS.length]!
  return (
    <svg viewBox="0 0 198 116" preserveAspectRatio="xMidYMax slice" aria-hidden>
      <path fill={sky} d="M0 0h198v116H0z" />
      <circle cx="164" cy="26" r="13" fill="#fff6cf" />
      <path d="M0 92q90-20 198 0v24H0z" fill="#7fc08a" />
      <path d="M56 52h86v48H56z" fill={wall} />
      <path d="M46 56 99 20l53 36z" fill={roof} />
      <path d="M68 64h18v16H68zM112 64h18v16h-18z" fill="#6aa9d8" />
      <path d="M91 72h16v28H91z" fill="#7a4a30" />
    </svg>
  )
}

/** Business · Dream Home — the sun goes down behind a house and its windows light up, above what the business offers. */
export default function DreamHome(props: BusinessTemplateProps) {
  useFonts('Bricolage Grotesque:opsz,wght@12..96,500;12..96,600;12..96,700;12..96,800')
  const v = useBusinessView(props)
  const { b } = v
  const id = useId()
  const items = shopItems(b)
  const groups = [...new Set(items.map((i) => (i.kind === 'service' ? 'Services' : (i.group ?? 'Offers'))))].slice(0, 3)
  const [tab, setTab] = useState(0)
  const group = groups[Math.min(tab, groups.length - 1)]
  const cards = groups.length > 1 ? items.filter((i) => (i.kind === 'service' ? 'Services' : (i.group ?? 'Offers')) === group) : items
  return (
    <div className={cx(s.page, props.compact && s.still)} style={{ '--brand': brandOf(b, '#d94f27') } as CSSProperties}>
      <header className={s.top}>
        <div className={s.scene}>
          <span className={s.day} aria-hidden />
          <svg viewBox="0 0 390 440" preserveAspectRatio="xMidYMax meet" aria-hidden>
            <defs>
              <linearGradient id={id} x2="0" y2="1">
                <stop stopColor="#fff" stopOpacity="0.9" />
                <stop offset="1" stopColor="#ffe2a8" />
              </linearGradient>
            </defs>
            <circle className={s.sun} cx="312" cy="250" r="46" fill={`url(#${id})`} />
            <path d="M-1800 340Q-900 240 0 330q90-60 190-26t200-30Q1200 210 2200 340v110H-1800z" fill="#7a3a70" />
            <path d="M-1800 390Q-900 330 0 372q120-44 390-10Q1200 330 2200 390v60H-1800z" fill="#38264f" />
            <path d="M62 226h150v146H62z" fill="#fff1e2" />
            <path d="M212 268h112v104H212z" fill="#ffd9bd" />
            <path d="M176 172h20v36l-20-16z" fill="#b83c2a" />
            <path d="M46 232 137 160l91 72z" fill="#e5553a" />
            <path d="M204 262h128v14H204z" fill="#2b2347" />
            <path className={s.lamp} d="M150 372h44l22 68h-92z" fill="#ffc98a" />
            {['M82 250h40v36H82z', 'M152 250h40v36h-40z', 'M82 308h40v36H82z', 'M234 290h68v46h-68z'].map((d, i) => (
              <g key={d}>
                <path d={d} fill="#5a4a78" />
                <path className={s.lit} d={d} fill="#ffd25e" style={{ '--i': i } as CSSProperties} />
              </g>
            ))}
            <path d="M102 250v36M82 268h40M172 250v36M152 268h40M102 308v36M82 326h40M268 290v46" stroke="#fff1e2" strokeWidth="3" />
            <path d="M154 308h36v64h-36z" fill="#2b2347" />
            <circle cx="183" cy="342" r="2.6" fill="#ffd25e" />
            <circle cx="30" cy="326" r="30" fill="#23523f" />
            <path d="M27 326h6v52h-6z" fill="#23182f" />
            <circle cx="356" cy="330" r="26" fill="#2d6a4c" />
            <path d="M353 330h6v44h-6z" fill="#23182f" />
          </svg>
          <div className={s.name}>
            <h1 style={fit(b.name, 6)}>{b.name}</h1>
            <p>{placeLine(b)}</p>
            <ShopState v={v} className={s.state} />
          </div>
        </div>
        <div className={s.info}>
          {groups.length > 1 && (
            <div className={s.tabs} role="group" aria-label="Show">
              {groups.map((g, i) => (
                <button key={g} type="button" aria-pressed={g === group} onClick={() => setTab(i)}>
                  {g}
                </button>
              ))}
            </div>
          )}
          {cards.length > 0 && (
            <ul key={group} className={s.cards} data-count={Math.min(cards.length, 3)}>
              {cards.map((c, i) => (
                <li key={c.id} style={{ '--i': i } as CSSProperties}>
                  <button type="button" onClick={() => (c.product ? v.setOpenProduct(c.product) : v.enquireAbout('service', c.id, `Enquiry about ${c.name}`))}>
                    {c.image ? <img src={c.image} alt="" loading="lazy" /> : <LittleHouse n={i} />}
                    <b>{c.name}</b>
                    {c.price && <strong>{c.price}</strong>}
                    {c.text && <span>{c.text}</span>}
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className={s.bar}>
            <ShopCta v={v} className={s.cta} message="I would like to plan a visit.">
              Plan a visit
            </ShopCta>
            <ShopActions v={v} className={s.quick} itemClassName={s.action} showLabels={false} iconSize={21} />
          </div>
        </div>
      </header>
      <ShopBody v={v} preview={props.preview} compact={props.compact} />
    </div>
  )
}
