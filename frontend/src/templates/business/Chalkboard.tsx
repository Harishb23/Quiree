import type { CSSProperties } from 'react'
import { stagger } from '../../lib/motion'
import { cx } from '../kit/parts'
import { fit, useFonts } from '../kit/premium'
import { ShopActions, ShopBody, ShopCta, ShopState, brandOf, placeLine, shopItems } from './ShopKit'
import { type BusinessTemplateProps, useBusinessView } from './shared'
import s from './Chalkboard.module.scss'

/** Business · Chalkboard — for schools and tuition centres: chalk draws and writes, the classes are pinned up as notes. */
export default function Chalkboard(props: BusinessTemplateProps) {
  useFonts('Cabin Sketch:wght@700', 'Patrick Hand')
  const v = useBusinessView(props)
  const { b } = v
  const classes = shopItems(b, 'service').slice(0, 4)
  return (
    <div className={cx(s.page, props.compact && s.still)} style={{ '--brand': brandOf(b, '#1f4d3e') } as CSSProperties}>
      <header className={s.top}>
        <div className={s.board}>
          <div className={s.writing}>
            <svg className={s.drawings} viewBox="0 0 340 120" fill="none" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <g stroke="#8fd8ff">
                <path pathLength={1} d="M12 22v72h70z" />
                <path pathLength={1} d="M12 82h12v12" />
              </g>
              <g stroke="#ffe27a">
                <path pathLength={1} d="M170 20a30 30 0 0 1 17 55v13h-34V75a30 30 0 0 1 17-55z" />
                <path pathLength={1} d="M156 96h28M161 103h18" />
                <path pathLength={1} d="M162 75V56l8 7 8-7v19" />
                <path pathLength={1} d="M170 2v8M126 16l6 6M214 16l-6 6M116 50h8M224 50h-8" />
              </g>
              <g stroke="#ff9fb2">
                {[0, 60, 120].map((r) => (
                  <ellipse key={r} pathLength={1} cx="292" cy="56" rx="42" ry="15" transform={`rotate(${r} 292 56)`} />
                ))}
                <circle cx="292" cy="56" r="7" fill="#ff9fb2" />
              </g>
            </svg>
            <h1 style={fit(b.name, 5)}>{b.name}</h1>
            <svg className={s.line} viewBox="0 0 270 10" fill="none" preserveAspectRatio="none" aria-hidden>
              <path pathLength={1} d="M4 5q40 6 82 1t92 1 88-3" stroke="#f7f7ee" strokeWidth="3.5" strokeLinecap="round" />
            </svg>
            <p className={s.place}>{placeLine(b)}</p>
            <ShopState v={v} className={s.state} />
          </div>
          {classes.length > 0 && (
            <ul className={s.notes}>
              {classes.map((item, i) => (
                <li key={item.id} style={stagger(i)}>
                  <button type="button" onClick={() => v.enquireAbout(item.kind, item.id, `Enquiry about ${item.name}`)}>
                    {item.name}
                    {item.text && <small>{item.text}</small>}
                    {item.price && <b>{item.price}</b>}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <span className={s.tray} aria-hidden>
          <i />
          <i />
          <i />
        </span>
        <div className={s.desk}>
          <ShopActions v={v} className={s.quick} itemClassName={s.action} showLabels={false} />
          <ShopCta v={v} className={s.cta} message="I would like to ask about a class.">
            Ask about a class
          </ShopCta>
        </div>
      </header>
      <ShopBody v={v} preview={props.preview} compact={props.compact} />
    </div>
  )
}
