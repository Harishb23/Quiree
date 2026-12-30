import type { CSSProperties } from 'react'
import type { TemplateProps } from '../types'
import { stagger } from '../../lib/motion'
import { useProfileView } from '../kit/useProfileView'
import { ProfileSections } from '../kit/ProfileSections'
import { Portrait, QuickActions, cx } from '../kit/parts'
import { careerStops, fit, highlights, useFonts } from '../kit/premium'
import s from './TheSummit.module.scss'

// The drawing is 390 wide; the ridges go on far to both sides for wide screens.
const RIDGES: { fill: string; high: number; low: number; d: string }[] = [
  { fill: '#f2a98c', high: 10, low: 74, d: 'L0 74 60 24 118 66 190 4 262 58 330 12 390 60' },
  { fill: '#b8788d', high: 60, low: 146, d: 'L0 144 74 94 150 126 268 30 390 144' },
  { fill: '#66648a', high: 140, low: 200, d: 'L0 194 90 156 190 194 300 136 390 194' },
  { fill: '#33567a', high: 216, low: 268, d: 'L0 270 120 222 220 266 330 214 390 246' },
  { fill: '#17324a', high: 322, low: 344, d: 'L0 346 95 326 200 334 300 338 390 314' },
]
const ridge = ({ d, high, low }: (typeof RIDGES)[number]) => {
  const side = (from: number, step: number) => Array.from({ length: 12 }, (_, k) => `${from + k * step} ${k % 2 ? low : high + ((k * 7) % 5) * 6}`)
  return `M-1010 600V${low}L${side(-1010 + 40, 85).join(' ')}${d}L${side(470, 85).join(' ')} 1420 ${low}V600z`
}
// Where the flags stand, from the valley to the top.
const PLACES = [
  { x: 92, y: 278 },
  { x: 236, y: 194 },
  { x: 182, y: 112 },
  { x: 268, y: 32 },
]

/** Pro · The Summit — studies and jobs as a climb: the sun rises with your photo in it, and a flag goes up at each step. */
export default function TheSummit(props: TemplateProps) {
  useFonts('Outfit:wght@400;500;600;700')
  const v = useProfileView(props)
  const still = props.compact
  const career = careerStops(v)
  const steps = career.length
    ? career.map((c) => ({ title: c.title, note: [c.now ? `${c.year ? `${c.year} to ` : ''}today` : c.year, c.place].filter(Boolean).join(', ') }))
    : highlights(v).names.map((title) => ({ title, note: '' }))
  const climb = steps.slice(-4)
  const flags = climb.map((step, i) => ({ ...step, ...(climb.length === 4 ? PLACES : [PLACES[0]!, PLACES[1]!, PLACES[3]!].slice(-climb.length))[i]!, top: i === climb.length - 1 }))
  const way = flags.reduce((d, f, i) => (i ? `${d}S${f.x + (i % 2 ? -46 : 52)} ${f.y + 34} ${f.x} ${f.y}` : `M60 326C100 306 40 300 ${f.x} ${f.y}`), '')
  return (
    <div className={cx(s.page, still && s.still)} style={v.style}>
      <header className={s.top}>
        <div className={s.sun}>
          <Portrait v={v} className={s.photo} />
        </div>
        <h1 style={fit(v.fullName, 6)}>{v.fullName}</h1>
        <p className={s.role}>{[v.designation, v.company].filter(Boolean).join(', ')}</p>
        <div className={s.scene}>
          <svg viewBox="0 0 390 356" aria-hidden>
            {RIDGES.map((r, i) => (
              <path key={i} className={s.ridge} d={ridge(r)} fill={r.fill} style={stagger(i)} />
            ))}
            <path d="M268 30 238 55 256 66 270 54 288 70 304 63z" fill="#fff4ea" className={s.ridge} style={stagger(1)} />
            {flags.length > 0 && <path d={way} className={s.way} />}
            {flags.map((f, i) => (
              <g key={i} className={s.flag} style={{ '--i': i, transformOrigin: `${f.x}px ${f.y}px` } as CSSProperties}>
                <path d={`M${f.x} ${f.y}V${f.y - 36}`} stroke="#fff" strokeWidth="3" />
                <path d={`M${f.x} ${f.y - 37}l26 8-26 9z`} fill={f.top ? 'var(--main)' : '#ffd15c'} />
                <circle cx={f.x} cy={f.y} r="6" fill="#fff" />
              </g>
            ))}
          </svg>
          {flags.length > 0 && (
            <ol aria-label={career.length ? 'Career' : highlights(v).title}>
              {flags.map((f, i) => (
                <li key={i} data-side={f.x < 150 ? 'right' : 'left'} style={{ '--x': f.x / 390, '--y': f.y / 356, '--i': i } as CSSProperties}>
                  <b>{f.title}</b>
                  {f.note && <span>{f.note}</span>}
                </li>
              ))}
            </ol>
          )}
        </div>
        <div className={s.valley}>
          <QuickActions v={v} className={s.quick} itemClassName={s.action} iconSize={21} />
          {props.actions && <div className={s.actions}>{props.actions}</div>}
        </div>
      </header>
      <ProfileSections v={v} still={still} className={s.rest} />
    </div>
  )
}
