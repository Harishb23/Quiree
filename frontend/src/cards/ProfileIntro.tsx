import { ArrowRight, Repeat, Smartphone } from 'lucide-react'
import type { PublicMode, PublicProfile } from '../types/api'
import { stagger } from '../lib/motion'
import { shortIntro, keySkills } from '../lib/profileIntro'
import { Portrait } from '../templates/kit/parts'
import { useProfileView } from '../templates/kit/useProfileView'
import styles from './ProfileIntro.module.scss'

/**
 * What a visitor sees right after scanning: who this is, in one glance. Everything else is behind "View Full Profile".
 * The parts come in one after the other (`--i` is their place in the row).
 */
export function ProfileIntro({
  profile,
  mode,
  modes,
  onPickMode,
  onChangeMode,
  onAddToHome,
  onOpen,
}: {
  profile: PublicProfile
  mode: PublicMode
  /** The modes the visitor chose; shown as tabs when there is more than one. */
  modes: PublicMode[]
  onPickMode: (id: string) => void
  onChangeMode?: () => void
  /** Left out when the profile is on the home screen already. */
  onAddToHome?: () => void
  onOpen: (button: HTMLElement) => void
}) {
  const v = useProfileView({ fullName: profile.fullName, photoUrl: profile.photoUrl, permanentUrl: profile.permanentUrl, mode })
  const about = v.show('about') ? shortIntro(v.data.summary ?? v.data.businessDescription) : null
  const skills = v.show('skills') ? keySkills(mode.skills) : []
  return (
    <div className={styles.screen}>
      <span className={styles.halo} aria-hidden />
      <main className={styles.card} aria-label={`Introduction of ${profile.fullName}`}>
        {modes.length > 1 && (
          <div className={styles.modes} role="tablist" aria-label="Selected modes">
            {modes.map((m) => (
              <button key={m.id} type="button" role="tab" aria-selected={m.id === mode.id} onClick={() => onPickMode(m.id)}>
                {m.modeName}
              </button>
            ))}
          </div>
        )}
        <div key={mode.id} className={styles.intro}>
          <span className={styles.photo} data-opening-face>
            <Portrait v={v} className={styles.portrait} />
          </span>
          <div className={styles.text}>
            <h1 style={stagger(1)}>{profile.fullName}</h1>
            <p className={styles.title} style={stagger(2)}>
              {v.designation}
              {v.company && <span>{v.company}</span>}
            </p>
            {about && (
              <p className={styles.about} style={stagger(3)}>
                {about}
              </p>
            )}
            {skills.length > 0 && (
              <ul className={styles.skills} aria-label="Key skills" style={stagger(4)}>
                {skills.map((name, i) => (
                  <li key={name} style={stagger(4 + i * 0.6)}>
                    {name}
                  </li>
                ))}
              </ul>
            )}
            <div className={styles.actions} style={stagger(7)}>
              <button type="button" className={styles.open} onClick={(e) => onOpen(e.currentTarget)}>
                View Full Profile <ArrowRight aria-hidden />
              </button>
              {onAddToHome && (
                <button type="button" className={styles.change} onClick={onAddToHome}>
                  <Smartphone aria-hidden /> Add to Home Screen
                </button>
              )}
              {onChangeMode && (
                <button type="button" className={styles.change} onClick={onChangeMode} aria-label="Change profile mode">
                  <Repeat aria-hidden /> {mode.modeName}
                </button>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
