import { useState } from 'react'
import { RotateCw } from 'lucide-react'
import type { TemplateProps } from '../types'
import { useProfileView } from '../kit/useProfileView'
import { ProfileSections } from '../kit/ProfileSections'
import { useTilt } from '../kit/useTilt'
import { Portrait, QuickActions, cx, useQrDataUrl } from '../kit/parts'
import s from './SignatureCard.module.scss'

/**
 * Pro · Signature Card — a foil business card that slides out of its envelope, leans towards the mouse or finger and
 * turns round to show the QR code. The foil takes the owner's two colours; without them it is holographic.
 */
export default function SignatureCard(props: TemplateProps) {
  const v = useProfileView(props)
  const still = props.compact
  const tiltRef = useTilt<HTMLDivElement>(still)
  const [turned, setTurned] = useState(false)
  const qr = useQrDataUrl(v.permanentUrl, '#1a1230')
  return (
    <div className={cx(s.page, still && s.still)} style={v.style}>
      <span className={s.glow} aria-hidden />
      <header className={s.top}>
        <div ref={tiltRef} className={s.scene}>
          <span className={s.envelopeBack} aria-hidden />
          <div className={s.rise}>
            <div className={s.card} data-turned={turned || undefined}>
              <div className={s.face}>
                <span className={s.foil} aria-hidden />
                <span className={s.shade} aria-hidden />
                <div className={s.front}>
                  <div className={s.row}>
                    <span className={s.company}>{v.company}</span>
                    <Portrait v={v} className={s.portrait} alt="" />
                  </div>
                  <div>
                    <h1>{v.fullName}</h1>
                    <p>{v.designation}</p>
                  </div>
                </div>
              </div>
              <div className={cx(s.face, s.back)} aria-hidden={!turned}>
                <span className={s.foil} aria-hidden />
                <span className={s.shade} aria-hidden />
                {qr && v.show('qr') && <img src={qr} alt="QR code of this profile" />}
                <div>
                  <strong>{v.fullName}</strong>
                  <p>{v.show('qr') ? 'Scan to open this profile' : v.designation}</p>
                </div>
              </div>
            </div>
          </div>
          <span className={s.envelopeFront} aria-hidden />
          <button type="button" className={s.turn} aria-pressed={turned} aria-label="Turn the card round" onClick={() => setTurned((t) => !t)} />
        </div>
        <p className={s.hint} aria-hidden>
          <RotateCw size={14} /> Tap the card to turn it
        </p>
        <QuickActions v={v} className={s.quick} itemClassName={s.action} iconSize={21} />
        {props.actions && <div className={s.actions}>{props.actions}</div>}
      </header>
      <ProfileSections v={v} still={still} />
    </div>
  )
}
