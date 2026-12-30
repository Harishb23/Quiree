import { useMemo, useState, type CSSProperties } from 'react'
import { HeartPulse, Phone, Stethoscope } from 'lucide-react'
import { stagger } from '../../lib/motion'
import { formatDuration } from '../../lib/business'
import { shortIntro } from '../../lib/profileIntro'
import { cx } from '../kit/parts'
import { fit, useFonts } from '../kit/premium'
import { ShopActions, ShopBody, ShopCta, ShopState, brandOf, hoursOn, nextDays, placeLine } from './ShopKit'
import { type BusinessTemplateProps, useBusinessView } from './shared'
import s from './CareClinic.module.scss'

const PULSE = 'M0 48H40l12-14 12 14h20l10 12 16-54 18 70 12-28h62l12-14 12 14h20l10 12 16-54 18 70 12-28h70'
const show = (date: string, options: Intl.DateTimeFormatOptions) => new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { ...options, timeZone: 'UTC' })

/** Business · Care Clinic — a heartbeat runs across the page; pick one of the next open days and ask for an appointment. */
export default function CareClinic(props: BusinessTemplateProps) {
  useFonts('DM Sans:opsz,wght@9..40,500;9..40,600;9..40,700')
  const v = useBusinessView(props)
  const { b } = v
  const days = useMemo(() => nextDays(b, 14).map((date) => ({ date, hours: hoursOn(b, date) })).filter((d) => d.hours).slice(0, 5), [b])
  const [picked, setPicked] = useState(0)
  const day = days[picked]
  const about = shortIntro(b.description, 110)
  return (
    <div className={cx(s.page, props.compact && s.still)} style={{ '--brand': brandOf(b, '#0a7f88') } as CSSProperties}>
      <header className={s.top}>
        <div className={s.head}>
          <div className={s.inner}>
            <p className={s.logo}>
              <span>{v.logo ? <img src={v.logo} alt="" /> : <HeartPulse size={24} aria-hidden />}</span>
              {placeLine(b)}
            </p>
            <h1 style={fit(b.name, 7)}>{b.name}</h1>
            {about && <p className={s.about}>{about}</p>}
            <ShopState v={v} className={s.state} />
          </div>
          <svg className={s.pulse} viewBox="0 0 390 84" preserveAspectRatio="none" fill="none" aria-hidden>
            <path d={PULSE} />
            <path d={PULSE} pathLength={1} />
          </svg>
        </div>
        <div className={s.body}>
          <div className={s.card}>
            {day?.hours ? (
              <>
                <p className={s.title}>Choose a day</p>
                <div className={s.days}>
                  {days.map((d, i) => (
                    <button key={d.date} type="button" aria-pressed={i === picked} aria-label={show(d.date, { weekday: 'long', day: 'numeric', month: 'long' })} style={stagger(i)} onClick={() => setPicked(i)}>
                      {show(d.date, { weekday: 'short' })}
                      <b>{show(d.date, { day: 'numeric' })}</b>
                    </button>
                  ))}
                </div>
                <p className={s.hours} aria-live="polite">
                  {show(day.date, { weekday: 'long' })}: open from {day.hours.opens} to {day.hours.closes}
                </p>
              </>
            ) : (
              <p className={s.title}>Appointments</p>
            )}
            <ShopCta v={v} className={s.cta} message={day ? `I would like an appointment on ${show(day.date, { weekday: 'long', day: 'numeric', month: 'long' })}. Which times are free?` : 'I would like an appointment. Which times are free?'}>
              {day ? `Ask for ${show(day.date, { weekday: 'long' })}` : 'Ask for an appointment'}
            </ShopCta>
          </div>
          {b.services.length > 0 && (
            <ul className={s.services} aria-label="Our care">
              {b.services.slice(0, 4).map((x, i) => (
                <li key={x.id} style={stagger(i)}>
                  <Stethoscope size={23} aria-hidden />
                  <b>{x.name}</b>
                  {(x.description || x.durationMinutes) && <span>{x.description || formatDuration(x.durationMinutes)}</span>}
                </li>
              ))}
            </ul>
          )}
          {v.call && (
            <a className={s.phone} href={v.call} onClick={() => v.track('CallClick')}>
              <Phone size={20} aria-hidden /> <span>Call us</span> <b>{b.phone}</b>
            </a>
          )}
          <ShopActions v={v} className={s.quick} itemClassName={s.action} iconSize={20} />
        </div>
      </header>
      <ShopBody v={v} preview={props.preview} compact={props.compact} />
    </div>
  )
}
