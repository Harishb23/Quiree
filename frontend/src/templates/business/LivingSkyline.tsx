import { useEffect, useState, type CSSProperties } from 'react'
import { BadgeCheck, Star } from 'lucide-react'
import { cx } from '../kit/parts'
import { StorefrontBody } from './BusinessSignature'
import { type BusinessTemplateProps, useBusinessView } from './shared'
import s from './LivingSkyline.module.scss'

/** Hour of the day (0 … 24) where the business is. */
function hourIn(timeZone: string | null | undefined, now = new Date()) {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: timeZone || undefined, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now)
    const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0)
    return get('hour') + get('minute') / 60
  } catch {
    return now.getHours() + now.getMinutes() / 60
  }
}

type Sky = 'night' | 'dawn' | 'day' | 'dusk'
const skyAt = (h: number): Sky => (h < 5.5 || h >= 19.5 ? 'night' : h < 8 ? 'dawn' : h < 17 ? 'day' : 'dusk')
const greetingAt = (h: number) => (h < 5 || h >= 17 ? 'Good evening' : h < 12 ? 'Good morning' : 'Good afternoon')

/** x, width, height of the houses, back row and front row. One quarter is 800 wide; the city has three. */
const BACK = [[0, 70, 150], [66, 54, 210], [116, 80, 170], [192, 50, 250], [238, 76, 185], [310, 60, 230], [366, 84, 160], [446, 52, 270], [494, 78, 200], [568, 60, 240], [624, 84, 175], [704, 50, 225], [750, 60, 165]] as const
const FRONT = [[-6, 92, 96], [94, 66, 142], [168, 88, 110], [264, 58, 168], [330, 96, 120], [434, 62, 150], [504, 90, 104], [602, 64, 160], [674, 80, 118], [762, 26, 146]] as const

const CITY = 2400
const quarters = (row: readonly (readonly [number, number, number])[]) => [0, 800, 1600].flatMap((dx) => row.map(([x, w, h]) => [x + dx, w, h] as const))
const outline = (row: readonly (readonly [number, number, number])[]) => quarters(row).map(([x, w, h]) => `M${x} 360v-${h}h${w}v${h}z`).join('')

const windowsOf = ([x, w, h]: readonly [number, number, number], house: number) => {
  const out: { x: number; y: number; n: number }[] = []
  for (let row = 0; row * 20 + 14 < h - 36; row++)
    for (let col = 0; col * 15 + 10 < w - 14; col++) {
      const n = (house * 31 + row * 17 + col * 53) % 11
      if (n < 6) out.push({ x: x + 10 + col * 15, y: 360 - h + 14 + row * 20, n })
    }
  return out
}
const ALL_WINDOWS = quarters(FRONT).flatMap((house, i) => windowsOf(house, i))
/** Windows that go on together, as one shape each. */
const WINDOWS = [0, 1, 2, 3, 4, 5].map((n) => ALL_WINDOWS.filter((w) => w.n === n).map((w) => `M${w.x} ${w.y}h6v9h-6z`).join(''))
const BACK_ROW = outline(BACK)
const FRONT_ROW = outline(FRONT)
const STARS = Array.from({ length: 34 }, (_, i) => ({ x: (i * 137) % 800, y: (i * 71) % 190, n: i % 5 }))

/**
 * Business · Living Skyline — a city under the real sky of the business: sun and moon follow its clock, windows light
 * up in the evening, and the sign says whether it is open.
 */
export default function LivingSkyline(props: BusinessTemplateProps) {
  const v = useBusinessView(props)
  const { b } = v
  const brand = /^#[0-9a-f]{6}$/i.test(b.brandColor) ? b.brandColor : '#5b3fa8'
  const [hour, setHour] = useState(() => (props.compact ? 18.4 : hourIn(b.timeZone)))
  useEffect(() => {
    if (props.compact) return
    const t = window.setInterval(() => setHour(hourIn(b.timeZone)), 60_000)
    return () => window.clearInterval(t)
  }, [props.compact, b.timeZone])

  const sky = skyAt(hour)
  // Sun from 5:30 to 19:30, moon in the hours between: both rise on the left and set on the right.
  const way = sky === 'night' ? ((hour - 19.5 + 24) % 24) / 10 : (hour - 5.5) / 14
  const light = { '--x': `${(8 + way * 84).toFixed(1)}%`, '--y': `${(62 - Math.sin(way * Math.PI) * 48).toFixed(1)}%` } as CSSProperties

  return (
    <div className={cx(s.page, props.compact && s.still)} style={{ ['--brand' as string]: brand }}>
      <header className={s.sky} data-sky={sky}>
        <span className={s.light} style={light} aria-hidden />
        <span className={cx(s.cloud, s.cloudOne)} aria-hidden />
        <span className={cx(s.cloud, s.cloudTwo)} aria-hidden />
        <svg className={s.stars} viewBox="0 0 800 200" preserveAspectRatio="xMidYMin slice" aria-hidden>
          {STARS.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={p.n === 0 ? 1.8 : 1.1} data-n={p.n} />
          ))}
        </svg>
        <svg className={s.city} viewBox={`0 0 ${CITY} 360`} preserveAspectRatio="xMidYMax slice" aria-hidden>
          <path className={s.backRow} d={BACK_ROW} />
          <path className={s.frontRow} d={FRONT_ROW} />
          <g className={s.windows}>
            {WINDOWS.map((d, n) => (
              <path key={n} d={d} data-n={n} />
            ))}
          </g>
          <rect className={s.road} y="336" width={CITY} height="24" />
        </svg>
        <span className={s.cars} aria-hidden />
        <div className={s.sign}>
          <p className={s.greeting}>{greetingAt(hour)}, welcome to</p>
          <h1>
            {b.name} {b.isVerified && <BadgeCheck aria-label="Verified business" />}
          </h1>
          <p className={s.meta}>{[b.categoryName, b.city].filter(Boolean).join(' · ')}</p>
          <div className={s.badges}>
            {v.open && (
              <span className={s.badge} data-open={v.open.isOpen || undefined}>
                <i aria-hidden /> {v.open.label}
              </span>
            )}
            {b.rating.count > 0 && (
              <span className={s.badge}>
                <Star size={13} aria-hidden /> {b.rating.average.toFixed(1)} ({b.rating.count})
              </span>
            )}
          </div>
        </div>
      </header>
      <div className={s.rest}>
        <StorefrontBody v={v} preview={props.preview} compact={props.compact} />
      </div>
    </div>
  )
}
