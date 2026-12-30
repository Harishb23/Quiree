import type { TemplateProps } from '../types'
import { stagger } from '../../lib/motion'
import { useProfileView } from '../kit/useProfileView'
import { ProfileSections } from '../kit/ProfileSections'
import { Portrait, QuickActions, cx, useQrDataUrl } from '../kit/parts'
import { fit, placeOf, useFonts, workingSince } from '../kit/premium'
import s from './Blueprint.module.scss'

/** The house, in the order in which it is drawn. */
const DRAWING = [
  'M22 262H324',
  'M50 262V132M302 132V262M50 132H302',
  'M34 142 176 56 318 142',
  'M242 95V58H264V110',
  'M150 262V178H202V262M176 178V262',
  'M72 160H126V210H72zM99 160V210M72 185H126',
  'M226 160H280V210H226zM253 160V210M226 185H280',
  'M191 104a15 15 0 1 1-30 0a15 15 0 1 1 30 0M176 89V119M161 104H191',
]
const MEASURES = ['M50 280H302M50 274V286M302 274V286', 'M334 56V262M328 56H340M328 262H340', 'M176 30V56']

/** Pro · Blueprint — for people who build things: a drawing that draws itself, with the profile in its title block. */
export default function Blueprint(props: TemplateProps) {
  useFonts('JetBrains Mono:wght@400;500;600', 'Space Grotesk:wght@600;700')
  const v = useProfileView(props)
  const still = props.compact
  const qr = useQrDataUrl(v.permanentUrl, '#0f3a8c')
  const projects = v.show('projects') ? v.data.projects.length : 0
  const facts = [
    { label: 'Company', value: v.company },
    { label: 'Place', value: placeOf(v) },
    { label: 'Working since', value: workingSince(v) },
    { label: 'Projects', value: projects || null },
    { label: 'Industry', value: v.mode.industry },
  ]
    .filter((f) => f.value)
    .slice(0, 4)
  if (!facts.length) facts.push({ label: 'Drawn by', value: v.fullName })
  return (
    <div className={cx(s.page, still && s.still)} style={v.style}>
      <header className={s.sheet}>
        <div className={s.head}>
          <p className={s.no}>
            <span>Sheet A-01</span>
            <span>{v.mode.modeName}</span>
          </p>
          <div className={s.who}>
            <div>
              <h1 style={fit(v.fullName, 6)}>{v.fullName}</h1>
              <p>{v.designation}</p>
            </div>
            <Portrait v={v} className={s.portrait} />
          </div>
        </div>
        <svg className={s.drawing} viewBox="0 0 346 296" fill="none" aria-hidden>
          {DRAWING.map((d, i) => (
            <path key={d} d={d} pathLength={1} style={stagger(i)} />
          ))}
          <g className={s.measure}>
            {MEASURES.map((d) => (
              <path key={d} d={d} />
            ))}
            <rect x="126" y="271" width="100" height="18" />
            <text x="176" y="284" textAnchor="middle">
              {v.firstName.slice(0, 13)}
            </text>
            <text x="176" y="24" textAnchor="middle">
              A
            </text>
          </g>
        </svg>
        <div className={s.block}>
          <div className={s.info} data-qr={(qr && v.show('qr')) || undefined}>
            <dl className={s.facts}>
                {facts.map((f) => (
                  <div key={f.label}>
                    <dt>{f.label}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>
            {qr && v.show('qr') && <img src={qr} alt="QR code of this profile" />}
          </div>
          <QuickActions v={v} className={s.quick} itemClassName={s.action} iconSize={20} />
          {props.actions && <div className={s.actions}>{props.actions}</div>}
        </div>
      </header>
      <ProfileSections v={v} still={still} />
    </div>
  )
}
