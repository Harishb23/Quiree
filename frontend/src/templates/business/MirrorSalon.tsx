import { useId, useState, type CSSProperties } from 'react'
import { Check } from 'lucide-react'
import { stagger } from '../../lib/motion'
import { formatDuration } from '../../lib/business'
import { cx } from '../kit/parts'
import { fit, useFonts } from '../kit/premium'
import { ShopActions, ShopBody, ShopCta, ShopPhoto, ShopState, brandOf, placeLine, shopItems, shopPhotos } from './ShopKit'
import { type BusinessTemplateProps, useBusinessView } from './shared'
import s from './MirrorSalon.module.scss'

/** Bulbs round the arch, in percent of the mirror. */
const BULBS = [[4, 96], [4, 81], [4, 66], [4, 51], [6, 36], [14, 22], [29, 10], [50, 5.5], [71, 10], [86, 22], [94, 36], [96, 51], [96, 66], [96, 81], [96, 96]] as const

/** Business · Mirror Salon — the lights round the mirror go on one after the other; pick a service and ask for a time. */
export default function MirrorSalon(props: BusinessTemplateProps) {
  useFonts('DM Serif Display', 'DM Sans:opsz,wght@9..40,500;9..40,600;9..40,700')
  const v = useBusinessView(props)
  const { b } = v
  const services = shopItems(b, 'service').slice(0, 6)
  const group = useId()
  const [picked, setPicked] = useState(0)
  const choice = services[picked]
  const minutes = (id: string) => b.services.find((x) => x.id === id)?.durationMinutes
  return (
    <div className={cx(s.page, props.compact && s.still)} style={{ '--brand': brandOf(b, '#a3304f') } as CSSProperties}>
      <header className={s.top}>
        <div className={s.mirror}>
          <div className={s.glass}>
            <ShopPhoto src={shopPhotos(b)[0]} name={b.name} />
            <span aria-hidden />
          </div>
          {BULBS.map(([x, y], i) => (
            <i key={i} style={{ ...stagger(i), left: `${x}%`, top: `${y}%` }} aria-hidden />
          ))}
        </div>
        <div className={s.info}>
          <h1 style={fit(b.name, 6)}>{b.name}</h1>
          <p className={s.place}>{placeLine(b)}</p>
          <ShopState v={v} className={s.state} />
          {services.length > 0 && (
            <fieldset className={s.card}>
              <legend>What would you like?</legend>
              {services.map((x, i) => (
                <label key={x.id} style={stagger(i)}>
                  <input type="radio" name={group} checked={i === picked} onChange={() => setPicked(i)} />
                  <span className={s.tick} aria-hidden>
                    <Check size={14} />
                  </span>
                  <span className={s.what}>
                    {x.name}
                    {minutes(x.id) ? <small>{formatDuration(minutes(x.id))}</small> : null}
                  </span>
                  {x.price && <b>{x.price}</b>}
                </label>
              ))}
            </fieldset>
          )}
          <ShopCta v={v} className={s.cta} message={choice ? `I would like an appointment: ${choice.name}. When do you have time?` : 'I would like an appointment. When do you have time?'}>
            Ask for a time
          </ShopCta>
          <ShopActions v={v} className={s.quick} itemClassName={s.action} iconSize={20} />
        </div>
      </header>
      <ShopBody v={v} preview={props.preview} compact={props.compact} />
    </div>
  )
}
