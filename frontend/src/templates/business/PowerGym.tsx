import { useEffect, useState, type CSSProperties } from 'react'
import { prefersReducedMotion, stagger } from '../../lib/motion'
import { formatDuration, nowInZone } from '../../lib/business'
import { cx } from '../kit/parts'
import { fit, useFonts } from '../kit/premium'
import { ShopActions, ShopBody, ShopCta, ShopPhoto, hoursOn, placeLine, shopItems, shopPhotos } from './ShopKit'
import { type BusinessTemplateProps, useBusinessView } from './shared'
import s from './PowerGym.module.scss'

/** Counts from 0 to 1 once. */
function useCount(still?: boolean, ms = 1500) {
  const [at, setAt] = useState(() => (still || prefersReducedMotion() ? 1 : 0))
  useEffect(() => {
    if (still || prefersReducedMotion()) return
    let frame = 0
    let start = 0
    const step = (now: number) => {
      start ||= now
      const t = Math.min(1, (now - start) / ms)
      setAt(1 - (1 - t) ** 3)
      if (t < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [still, ms])
  return at
}

const COLORS = ['#d4ff2b', '#ff6a42', '#38c6ff']

/** Business · Power Gym — black and lime: rings fill up while the numbers count, and a ribbon runs with the news. */
export default function PowerGym(props: BusinessTemplateProps) {
  useFonts('Archivo:wght@500;600;700', 'Archivo Black')
  const v = useBusinessView(props)
  const { b } = v
  const at = useCount(props.compact)
  const items = shopItems(b, 'service')
  const years = b.yearEstablished ? new Date().getFullYear() - b.yearEstablished : 0
  const today = hoursOn(b, nowInZone(b.timeZone).date)
  const open = today ? (Number(today.closes.slice(0, 2)) - Number(today.opens.slice(0, 2)) + 24) % 24 : 0
  // Only what is true for this business. A ring is full at `of`.
  const facts = [
    b.rating.count > 0 && { value: b.rating.average, of: 5, digits: 1, label: `stars from ${b.rating.count} reviews` },
    items.length > 0 && { value: items.length, of: Math.max(8, items.length), digits: 0, label: 'ways to train' },
    open > 0 && { value: open, of: 24, digits: 0, label: 'hours open today' },
    years > 0 && { value: years, of: Math.max(15, years), digits: 0, label: years === 1 ? 'year' : 'years' },
  ]
    .filter((f) => !!f)
    .slice(0, 3)
  const news = [...b.offers.map((o) => o.title), today && `Open ${today.opens} to ${today.closes}`, placeLine(b)].filter(Boolean).join('  ✱  ') + '  ✱  '
  const words = b.name.split(/\s+/)
  const photo = shopPhotos(b)[0]
  return (
    <div className={cx(s.page, props.compact && s.still)} style={{ '--brand': '#d4ff2b' } as CSSProperties}>
      <header className={s.top}>
        <div className={s.name} data-photo={!!photo || undefined}>
          {photo && <ShopPhoto src={photo} name={b.name} className={s.photo} />}
          <h1 style={fit(b.name)} aria-label={b.name}>
            {words.map((w, i) => (
              <span key={i} style={stagger(i)} aria-hidden>
                {w}{' '}
              </span>
            ))}
          </h1>
        </div>
        <div className={s.ribbon}>
          <p>
            <span>{news}</span>
            {[1, 2, 3].map((n) => (
              <span key={n} aria-hidden>
                {news}
              </span>
            ))}
          </p>
        </div>
        <div className={s.info}>
          {facts.length > 0 && (
            <div className={s.stats}>
              <svg viewBox="0 0 184 184" aria-hidden>
                {facts.map((f, i) => (
                  <g key={i} stroke={COLORS[i]}>
                    <circle cx="92" cy="92" r={82 - i * 20} opacity="0.17" />
                    <circle cx="92" cy="92" r={82 - i * 20} pathLength={1} strokeDasharray={`${Math.max(0.001, (f.value / f.of) * at)} 2`} />
                  </g>
                ))}
              </svg>
              <dl>
                {facts.map((f, i) => (
                  <div key={i}>
                    <dt style={{ color: COLORS[i] }}>{(f.value * at).toFixed(f.digits)}</dt>
                    <dd>{f.label}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
          {items.length > 0 && (
            <ul className={s.list}>
              {items.slice(0, 5).map((x, i) => {
                const minutes = b.services.find((y) => y.id === x.id)?.durationMinutes
                return (
                  <li key={x.id} style={stagger(i)}>
                    <button type="button" onClick={() => v.enquireAbout(x.kind, x.id, `Enquiry about ${x.name}`)}>
                      <b>{x.name}</b>
                      <span>{[minutes && formatDuration(minutes), x.price].filter(Boolean).join(' · ')}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
          <div className={s.bar}>
            <ShopCta v={v} className={s.cta} message="I would like to start training.">
              Start training
            </ShopCta>
            <ShopActions v={v} className={s.quick} itemClassName={s.action} showLabels={false} iconSize={21} />
          </div>
        </div>
      </header>
      <ShopBody v={v} preview={props.preview} compact={props.compact} />
    </div>
  )
}
