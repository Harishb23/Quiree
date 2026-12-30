import { type CSSProperties, type PointerEvent, useRef, useState } from 'react'
import { formatDuration } from '../../lib/business'
import { prefersReducedMotion, stagger } from '../../lib/motion'
import { cx } from '../kit/parts'
import { fit, useFonts } from '../kit/premium'
import { ShopActions, ShopBody, ShopCta, ShopState, brandOf, placeLine, shopItems } from './ShopKit'
import { type BusinessTemplateProps, useBusinessView } from './shared'
import s from './StillWater.module.scss'

const STONES = [
  { d: 'M99 178c0-24 40-34 98-34s94 12 94 36-42 32-98 32-94-8-94-34z', fill: 'url(#zenDark)' },
  { d: 'M122 124c2-20 34-28 76-28s70 10 70 30-34 26-74 26-74-8-72-28z', fill: 'url(#zenLight)' },
  { d: 'M142 76c2-18 28-24 58-22s50 10 48 26-26 22-56 21-52-8-50-25z', fill: 'url(#zenDark)' },
  { d: 'M160 36c2-14 20-18 40-17s36 8 34 20-18 17-40 16-36-6-34-19z', fill: 'url(#zenLight)' },
]

interface Ripple {
  id: number
  x: number
  y: number
}

/** Business · Still Water — for spas and yoga studios: stones settle one by one, and the water ripples where you touch it. */
export default function StillWater(props: BusinessTemplateProps) {
  useFonts('Hanken Grotesk:wght@300;500;600')
  const v = useBusinessView(props)
  const { b } = v
  const [ripples, setRipples] = useState<Ripple[]>([])
  const next = useRef(0)
  const items = shopItems(b, 'service').slice(0, 5)
  const touch = (e: PointerEvent<HTMLElement>) => {
    if (props.compact || prefersReducedMotion()) return
    const r = e.currentTarget.getBoundingClientRect()
    // Each ring takes itself away when it has faded out.
    setRipples((all) => [...all.slice(-4), { id: next.current++, x: e.clientX - r.left, y: e.clientY - r.top }])
  }
  return (
    <div className={cx(s.page, props.compact && s.still)} style={{ '--brand': brandOf(b, '#0f6a70') } as CSSProperties}>
      <header className={s.top} onPointerDown={touch}>
        {ripples.map((r) => (
          <i key={r.id} className={s.ripple} style={{ left: r.x, top: r.y }} onAnimationEnd={() => setRipples((all) => all.filter((x) => x.id !== r.id))} aria-hidden />
        ))}
        <div className={s.inner}>
          <div className={s.pond}>
            <svg viewBox="0 -70 390 330" aria-hidden>
              <defs>
                <radialGradient id="zenDark" cx=".38" cy=".25" r=".9">
                  <stop stopColor="#8b969b" />
                  <stop offset=".55" stopColor="#4a555b" />
                  <stop offset="1" stopColor="#1f282d" />
                </radialGradient>
                <radialGradient id="zenLight" cx=".38" cy=".25" r=".9">
                  <stop stopColor="#fbf6ee" />
                  <stop offset=".6" stopColor="#d6cabb" />
                  <stop offset="1" stopColor="#93857a" />
                </radialGradient>
              </defs>
              <g fill="none" stroke="#fff">
                {Array.from({ length: 6 }, (_, k) => (
                  <ellipse key={k} className={s.ring} style={stagger(k)} cx="195" cy="204" rx={96 + k * 34} ry={20 + k * 9.5} strokeWidth={3 - k * 0.3} opacity={0.75 - k * 0.1} />
                ))}
              </g>
              <ellipse cx="195" cy="212" rx="96" ry="17" fill="#0f585f" opacity=".5" />
              {STONES.map((stone, i) => (
                <path key={i} className={s.stone} style={stagger(i)} d={stone.d} fill={stone.fill} />
              ))}
              <g transform="translate(196 16)">
                <g className={s.lotus}>
                  <path d="M0 0C-26-4-40-22-42-40-24-38-6-24 0 0zM0 0C26-4 40-22 42-40 24-38 6-24 0 0z" fill="#ff9fb0" />
                  <path d="M0 0C-18-14-24-34-18-54-4-44 2-20 0 0zM0 0C18-14 24-34 18-54 4-44-2-20 0 0z" fill="#ffc0cb" />
                  <path d="M0 0C-12-20-12-44 0-62 12-44 12-20 0 0z" fill="#ffe3e8" />
                </g>
              </g>
              <path d="M20 242c30-10 60-4 70 8-24 12-56 8-70-8zM318 250c18-14 46-14 62-4-14 16-42 18-62 4z" fill="#2f8f77" opacity=".85" />
            </svg>
          </div>
          <div className={s.title}>
            <h1 style={fit(b.name, 5)}>{b.name}</h1>
            <p>{placeLine(b)}</p>
            <ShopState v={v} className={s.state} />
          </div>
          <div className={s.info}>
            {items.length > 0 && (
              <ul>
                {items.map((item, i) => {
                  const minutes = b.services.find((x) => x.id === item.id)?.durationMinutes
                  return (
                    <li key={item.id} style={stagger(i)}>
                      <span>{item.name}</span>
                      {minutes && <small>{formatDuration(minutes)}</small>}
                      {item.price && <b>{item.price}</b>}
                    </li>
                  )
                })}
              </ul>
            )}
            <ShopActions v={v} className={s.quick} itemClassName={s.action} showLabels={false} iconSize={21} />
            <ShopCta v={v} className={s.cta} message="I would like to ask for a time.">
              Ask for a time
            </ShopCta>
          </div>
        </div>
      </header>
      <ShopBody v={v} preview={props.preview} compact={props.compact} />
    </div>
  )
}
