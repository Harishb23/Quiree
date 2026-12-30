import type { TemplateProps } from '../types'
import { stagger } from '../../lib/motion'
import { useProfileView } from '../kit/useProfileView'
import { ProfileSections } from '../kit/ProfileSections'
import { Portrait, QuickActions, cx } from '../kit/parts'
import { fit, highlights, useFonts } from '../kit/premium'
import s from './NeonNights.module.scss'

const ARCH = 'M8 284V120a112 112 0 0 1 224 0v164z'

/** Pro · Neon Nights — your name as a neon sign on a brick wall: the tubes flicker on one by one, then glow softly. */
export default function NeonNights(props: TemplateProps) {
  useFonts('Tilt Neon')
  const v = useProfileView(props)
  const still = props.compact
  const signs = (v.show('skills') && v.mode.skills.length ? v.mode.skills.map((x) => x.name) : highlights(v).names).slice(0, 7)
  return (
    <div className={cx(s.page, still && s.still)} style={v.style}>
      <header className={s.top}>
        <span className={s.light} aria-hidden />
        <div className={s.inner}>
          <div className={s.arch}>
            <Portrait v={v} className={s.photo} />
            <svg viewBox="0 0 240 290" fill="none" aria-hidden>
              <path d={ARCH} stroke="var(--main)" strokeWidth="16" opacity="0.4" className={s.haze} />
              <path d={ARCH} stroke="color-mix(in srgb, var(--main) 70%, #fff)" strokeWidth="6" />
              <path d={ARCH} stroke="#fff" strokeWidth="2.2" />
            </svg>
          </div>
          <div className={s.info}>
            <h1 style={fit(v.fullName, 5)}>
              {v.fullName.split(/\s+/).map((w, i) => (
                <span key={i} style={stagger(i)}>
                  {w}{' '}
                </span>
              ))}
            </h1>
            <p className={s.role}>
              {v.designation}
              {v.company && <span>{v.company}</span>}
            </p>
            {signs.length > 0 && (
              <ul className={s.signs}>
                {signs.map((name, i) => (
                  <li key={i} style={stagger(i)}>
                    {name}
                  </li>
                ))}
              </ul>
            )}
            <QuickActions v={v} className={s.quick} itemClassName={s.action} showLabels={false} iconSize={21} />
            {props.actions && <div className={s.actions}>{props.actions}</div>}
          </div>
        </div>
      </header>
      <ProfileSections v={v} still={still} className={s.rest} />
    </div>
  )
}
