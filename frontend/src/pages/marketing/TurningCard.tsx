import { Globe, Mail, MapPin, MessageCircle, Phone, ScanLine, UserRound } from 'lucide-react'
import { usePointerTilt } from './motion'
import { DecorativeQr } from './shared'
import styles from './Marketing.module.scss'

/** Illustration: a digital card that keeps turning, with the details on one side and its QR code on the other. */
export function TurningCard() {
  const tiltRef = usePointerTilt<HTMLDivElement>()
  return (
    <div ref={tiltRef} className={styles.turnStage} aria-hidden>
      <div className={styles.turnTilt}>
        <div className={styles.turnCard}>
          <div className={styles.turnFront}>
            <div className={styles.turnPerson}>
              <span className={styles.turnAvatar}>
                <UserRound />
              </span>
              <span>
                <strong>Your name</strong>
                <span>Your job, your company</span>
              </span>
            </div>
            <div className={styles.turnActions}>
              {[Phone, MessageCircle, Mail, Globe, MapPin].map((Icon, i) => (
                <span key={i}>
                  <Icon />
                </span>
              ))}
            </div>
          </div>
          <div className={styles.turnBack}>
            <DecorativeQr size={148} />
            <span>
              <ScanLine />
              <strong>Scan me</strong>
              <span>Opens on any phone</span>
            </span>
          </div>
        </div>
      </div>
      <span className={styles.turnShadow} />
    </div>
  )
}
