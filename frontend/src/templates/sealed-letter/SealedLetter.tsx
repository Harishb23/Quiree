import type { TemplateProps } from '../types'
import { useProfileView } from '../kit/useProfileView'
import { ProfileSections } from '../kit/ProfileSections'
import { Portrait, QuickActions, cx } from '../kit/parts'
import { fit, introOf, useFonts } from '../kit/premium'
import s from './SealedLetter.module.scss'

/** Pro · Sealed Letter — the envelope opens and a personal letter slides out, closed with your own wax seal. */
export default function SealedLetter(props: TemplateProps) {
  useFonts('Pinyon Script', 'Cormorant Garamond:wght@500;600;700')
  const v = useProfileView(props)
  const still = props.compact
  const intro = introOf(v, 190)
  return (
    <div className={cx(s.page, still && s.still)} style={v.style}>
      <header className={s.top}>
        <div className={s.paper}>
          <Portrait v={v} className={s.photo} />
          <h1 style={fit(v.fullName, 6)}>{v.fullName}</h1>
          <p className={s.role}>
            {v.designation}
            {v.company && <span>{v.company}</span>}
          </p>
          <p className={s.text}>
            Hello, and thank you for opening this.
            {intro && <span>{intro}</span>}
          </p>
          <p className={s.signed} style={fit(v.firstName)}>{v.firstName}</p>
        </div>
        <div className={s.lower}>
          <svg className={s.flap} viewBox="0 0 362 250" preserveAspectRatio="none" aria-hidden>
            <path d="M0 250 170 12q11-14 22 0L362 250z" fill="#e8eef4" />
            <path d="M22 250 172 34q9-12 18 0L340 250z" fill="var(--ink)" />
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => (
              <path key={k} d={`M${40 + k * 17} 250 181 50 ${322 - k * 17} 250`} fill="none" stroke="#b99a5b" opacity="0.55" />
            ))}
          </svg>
          <svg className={s.pocket} viewBox="0 0 362 130" preserveAspectRatio="none" aria-hidden>
            <path d="M0 0 181 128 362 0V130H0z" fill="#e6edf4" />
            <path d="M0 0 181 128 362 0" fill="none" stroke="#fff" strokeWidth="2" />
          </svg>
          <svg className={s.seal} viewBox="0 0 96 96" role="img" aria-label={`Seal with the initials ${v.initials}`}>
            <path
              d="M48 3c9 0 13 6 21 8s15 6 17 14 7 13 6 23-6 14-9 21-9 15-18 17-11 6-19 5-14-4-22-8S9 72 7 62 1 48 5 38s6-18 14-23S37 3 48 3z"
              fill="var(--main)"
            />
            <circle cx="48" cy="47" r="31" fill="color-mix(in srgb, var(--main) 86%, #000)" stroke="color-mix(in srgb, var(--main) 72%, #fff)" strokeWidth="2" />
            <path d="M17 34q12-20 34-19" stroke="#fff" strokeWidth="3.5" fill="none" strokeLinecap="round" opacity="0.45" />
            <text x="48" y="58" textAnchor="middle" fontSize="32" fontWeight="600" fill="color-mix(in srgb, var(--main) 34%, #fff)">
              {v.initials}
            </text>
          </svg>
          <div className={s.envelope}>
            <QuickActions v={v} className={s.quick} itemClassName={s.action} iconSize={20} />
            {props.actions && <div className={s.actions}>{props.actions}</div>}
          </div>
        </div>
      </header>
      <ProfileSections v={v} still={still} className={s.rest} />
    </div>
  )
}
