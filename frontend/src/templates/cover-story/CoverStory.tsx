import type { TemplateProps } from '../types'
import { useProfileView } from '../kit/useProfileView'
import { ProfileSections } from '../kit/ProfileSections'
import { Portrait, QuickActions, cx, useQrDataUrl } from '../kit/parts'
import { fit, highlights, introOf, placeOf, useFonts, workingSince } from '../kit/premium'
import s from './CoverStory.module.scss'

/** Pro · Cover Story — the person on the front page of a magazine: headlines slide in, the lower page turns over. */
export default function CoverStory(props: TemplateProps) {
  useFonts('Playfair Display:wght@700;900')
  const v = useProfileView(props)
  const still = props.compact
  const qr = useQrDataUrl(v.permanentUrl)
  const surname = v.fullName.trim().split(/\s+/).pop() ?? v.fullName
  const since = workingSince(v)
  const years = since ? new Date().getFullYear() - since : 0
  const headline = introOf(v, 74)
  const topics = highlights(v).names.slice(0, 3)
  return (
    <div className={cx(s.page, still && s.still)} style={v.style}>
      <header className={s.cover}>
        <div className={s.art} data-bare={(!headline && !topics.length) || undefined}>
          <p className={s.issue}>
            <span>{v.mode.modeName} edition</span>
            <span>{placeOf(v)}</span>
          </p>
          <p className={s.mast} style={fit(surname)} aria-hidden>
            {surname}
          </p>
          <Portrait v={v} className={s.portrait} />
          <div className={s.lines}>
            {years > 1 && (
              <p className={s.number}>
                <b>{years}</b> years of experience
              </p>
            )}
            {topics.length > 0 && (
              <ul className={s.topics}>
                {topics.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            )}
            {headline && <p className={s.headline}>{headline}</p>}
          </div>
        </div>
        <div className={s.foot}>
          <div className={s.who}>
            <div>
              <h1 style={fit(v.fullName, 7)}>{v.fullName}</h1>
              <p>{[v.designation, v.company].filter(Boolean).join(', ')}</p>
            </div>
            {qr && v.show('qr') && <img src={qr} alt="QR code of this profile" />}
          </div>
          <QuickActions v={v} className={s.quick} itemClassName={s.action} showLabels={false} iconSize={20} />
          {props.actions && <div className={s.actions}>{props.actions}</div>}
        </div>
      </header>
      <ProfileSections v={v} still={still} className={s.story} />
    </div>
  )
}
