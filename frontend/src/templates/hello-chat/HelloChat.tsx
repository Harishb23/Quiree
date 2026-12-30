import type { ReactNode } from 'react'
import type { TemplateProps } from '../types'
import { stagger } from '../../lib/motion'
import { useProfileView } from '../kit/useProfileView'
import { ProfileSections } from '../kit/ProfileSections'
import { Portrait, QuickActions, cx } from '../kit/parts'
import { introOf, useFonts } from '../kit/premium'
import s from './HelloChat.module.scss'

/** Pro · Hello Chat — the person introduces themself in a chat; each answer is "typed" before it arrives. */
export default function HelloChat(props: TemplateProps) {
  useFonts('Manrope:wght@500;600;700;800')
  const v = useProfileView(props)
  const { data } = v
  const still = props.compact
  const about = introOf(v, 150)
  const services = v.show('services') ? data.services.slice(0, 4) : []
  const skills = v.show('skills') ? v.mode.skills.slice(0, 6).map((x) => x.name) : []
  const work = v.show('projects') ? data.projects[0] : undefined
  const job = v.show('experience') ? data.experiences[0] : undefined
  const first = v.firstName

  const chat: { me?: boolean; big?: boolean; node: ReactNode }[] = [{ big: true, node: `Hi, I’m ${first}! 👋` }]
  if (about) chat.push({ node: about })
  if (services.length || skills.length) {
    chat.push({ me: true, node: 'What can you help me with?' })
    chat.push({
      node: (
        <ul className={s.chips}>
          {(services.length ? services.map((x) => x.name) : skills).map((n, i) => (
            <li key={i}>{n}</li>
          ))}
        </ul>
      ),
    })
  }
  if (work || job) {
    const card = work ? { title: work.title, text: work.outcome ?? work.description ?? work.role } : { title: job!.title, text: job!.company }
    chat.push({ me: true, node: work ? 'Nice! What did you make?' : 'Nice! Where do you work?' })
    chat.push({
      node: (
        <span className={s.card}>
          <b>{card.title}</b>
          {card.text && <span>{card.text}</span>}
        </span>
      ),
    })
  }
  if (v.quickActions.length) {
    chat.push({ me: true, node: 'Can we talk?' })
    chat.push({ node: 'Sure. Pick what suits you 👇' })
  }

  return (
    <div className={cx(s.page, still && s.still)} style={v.style}>
      <header className={s.room}>
        <div className={s.bar}>
          <span className={s.avatar}>
            <Portrait v={v} />
          </span>
          <div>
            <h1>{v.fullName}</h1>
            <p>{[v.designation, v.company].filter(Boolean).join(', ')}</p>
          </div>
        </div>
        <ol className={s.chat} aria-label={`${first} says hello`}>
          {chat.map((m, i) => (
            <li key={i} className={cx(m.me && s.me, m.big && s.big)} style={stagger(i)}>
              {!m.me && (
                <span className={s.typing} aria-hidden>
                  <i />
                  <i />
                  <i />
                </span>
              )}
              <div className={s.bubble}>{m.node}</div>
            </li>
          ))}
        </ol>
        <div className={s.reply}>
          <QuickActions v={v} className={s.quick} itemClassName={s.action} iconSize={18} />
          {props.actions && <div className={s.actions}>{props.actions}</div>}
        </div>
      </header>
      <ProfileSections v={v} still={still} />
    </div>
  )
}
