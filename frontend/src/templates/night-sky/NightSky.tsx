import type { TemplateProps } from '../types'
import { stagger } from '../../lib/motion'
import { keySkills } from '../../lib/profileIntro'
import { useProfileView } from '../kit/useProfileView'
import { ProfileSections } from '../kit/ProfileSections'
import { Portrait, QuickActions, cx } from '../kit/parts'
import { fit, highlights, introOf, useFonts } from '../kit/premium'
import s from './NightSky.module.scss'

const STARS = Array.from({ length: 90 }, (_, n) => ({ x: (n * 97) % 400, y: (n * 61 + n * n * 3) % 700, r: 0.5 + (n % 4) * 0.42, n: n % 5 }))
/** Places of the skills. Every star is joined to one before it, so the picture works with any number of them. */
const PLACES = [
  { x: 62, y: 74 },
  { x: 160, y: 36, to: 0 },
  { x: 250, y: 104, to: 1, big: true },
  { x: 334, y: 48, to: 2 },
  { x: 206, y: 206, to: 2 },
  { x: 86, y: 248, to: 4 },
  { x: 316, y: 262, to: 4 },
]

/** Long names go on two lines. */
function lines(name: string): string[] {
  const cut = (t: string) => (t.length > 15 ? `${t.slice(0, 14)}…` : t)
  if (name.length <= 12 || !name.includes(' ')) return [cut(name)]
  const words = name.split(/\s+/)
  const half = Math.ceil(words.length / 2)
  return [words.slice(0, half).join(' '), words.slice(half).join(' ')].map(cut)
}

/** Pro · Night Sky — skills as a constellation: stars twinkle and a line draws itself from one skill to the next. */
export default function NightSky(props: TemplateProps) {
  useFonts('Cormorant Garamond:wght@600;700')
  const v = useProfileView(props)
  const still = props.compact
  const skills = v.show('skills') ? keySkills(v.mode.skills, PLACES.length) : []
  const names = (skills.length > 1 ? skills : highlights(v).names).slice(0, PLACES.length)
  const about = introOf(v, 150)
  return (
    <div className={cx(s.page, still && s.still)} style={v.style}>
      <header className={s.sky}>
        <svg className={s.stars} viewBox="0 0 400 700" preserveAspectRatio="xMidYMid slice" aria-hidden>
          {STARS.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={p.r} data-n={p.n} />
          ))}
        </svg>
        <span className={s.shooting} aria-hidden />
        <div className={s.who}>
          <div>
            <h1 style={fit(v.fullName, 6)}>{v.fullName}</h1>
            <p>{[v.designation, v.company].filter(Boolean).join(', ')}</p>
          </div>
          <Portrait v={v} className={s.moon} />
        </div>
        {names.length > 1 && (
          <svg className={s.stage} viewBox="0 0 400 320" fill="none" aria-hidden>
            {names.map((_, i) => {
              const p = PLACES[i]!
              if (p.to == null) return null
              const from = PLACES[p.to]!
              return <path key={i} d={`M${from.x} ${from.y}L${p.x} ${p.y}`} pathLength={1} style={stagger(i)} />
            })}
            {names.map((name, i) => {
              const p = PLACES[i]!
              return (
                <g key={i} className={s.star} style={{ ...stagger(i), transformOrigin: `${p.x}px ${p.y}px` }}>
                  <circle className={s.halo} cx={p.x} cy={p.y} r={p.big ? 17 : 12} />
                  <circle cx={p.x} cy={p.y} r={p.big ? 6.5 : 4.5} />
                  {lines(name).map((text, l) => (
                    <text key={l} x={p.big ? p.x + 24 : p.x} y={p.big ? p.y + 6 + l * 17 : p.y + 30 + l * 17} textAnchor={p.big ? 'start' : 'middle'}>
                      {text}
                    </text>
                  ))}
                </g>
              )
            })}
          </svg>
        )}
        <div className={s.glass}>
          {about && <p>{about}</p>}
          <QuickActions v={v} className={s.quick} itemClassName={s.action} iconSize={21} />
          {props.actions && <div className={s.actions}>{props.actions}</div>}
        </div>
      </header>
      <ProfileSections v={v} still={still} />
    </div>
  )
}
