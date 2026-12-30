import { useState } from 'react'
import { Plane } from 'lucide-react'
import type { TemplateProps } from '../types'
import { stagger } from '../../lib/motion'
import { useProfileView } from '../kit/useProfileView'
import { ProfileSections } from '../kit/ProfileSections'
import { Portrait, QuickActions, cx, useQrDataUrl } from '../kit/parts'
import s from './BoardingPass.module.scss'

/** Three letters, like an airport code. */
const code = (name: string) => name.replace(/[^\p{L}\p{M}]/gu, '').slice(0, 3).toUpperCase()

/**
 * Pro · Boarding Pass — the profile as a flight ticket: the name flips in like a departure board, a plane crosses the
 * route, and saving the contact tears off the stub.
 */
export default function BoardingPass(props: TemplateProps) {
  const v = useProfileView(props)
  const still = props.compact
  const [torn, setTorn] = useState(false)
  const qr = useQrDataUrl(v.permanentUrl, '#10302a')
  const facts = [
    { label: 'Role', value: v.designation },
    { label: 'Company', value: v.company },
    { label: 'Based in', value: v.show('contact') ? v.mode.contact.location : null },
    { label: 'Industry', value: v.mode.industry },
  ].filter((f): f is { label: string; value: string } => !!f.value)
  let letter = 0
  return (
    <div className={cx(s.page, still && s.still)} style={v.style}>
      <header className={s.top}>
        <div className={s.ticket}>
          <div className={s.pass}>
            <div className={s.band}>
              <span>Contact pass</span>
              <Plane size={18} aria-hidden />
            </div>
            <div className={s.route} aria-hidden>
              <strong>YOU</strong>
              <span className={s.line}>
                <i>
                  <Plane size={24} />
                </i>
              </span>
              <strong>{code(v.fullName) || 'ME'}</strong>
            </div>
            <div className={s.who}>
              <div>
                <span className={s.label}>Passenger</span>
                <h1 aria-label={v.fullName}>
                  {v.fullName.split(/\s+/).map((word, w) => (
                    <span key={w} className={s.word} aria-hidden>
                      {Array.from(word).map((ch) => (
                        <b key={letter} style={stagger(letter++)}>
                          {ch}
                        </b>
                      ))}
                    </span>
                  ))}
                </h1>
              </div>
              <Portrait v={v} className={s.portrait} alt="" />
            </div>
            <dl className={s.facts}>
              {facts.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className={s.stub} data-torn={torn || undefined} onClick={() => setTorn(true)}>
            {qr && v.show('qr') && <img src={qr} alt="QR code of this profile" />}
            <div className={s.stubText}>
              <span className={s.label}>Your stub</span>
              <p>Tear it off and keep the contact.</p>
              <span className={s.bars} aria-hidden />
            </div>
            {props.actions && <div className={s.actions}>{props.actions}</div>}
          </div>
        </div>
        <QuickActions v={v} className={s.quick} itemClassName={s.action} iconSize={20} />
      </header>
      <ProfileSections v={v} still={still} />
    </div>
  )
}
