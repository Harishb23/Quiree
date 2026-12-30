import type { CSSProperties, ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'
import type { TemplateProps } from '../types'
import { useProfileView, type QuickAction } from '../kit/useProfileView'
import { ProfileSections } from '../kit/ProfileSections'
import { ActionIcon, Portrait, cx, useQrDataUrl } from '../kit/parts'
import { fit, highlights, introOf, placeOf, useFonts, workingSince } from '../kit/premium'
import s from './BentoBoard.module.scss'

/** Pro · Bento Board — everything about a person in neat tiles that pop in one by one and lift under the finger. */
export default function BentoBoard(props: TemplateProps) {
  useFonts('Manrope:wght@500;600;700;800')
  const v = useProfileView(props)
  const still = props.compact
  const qr = useQrDataUrl(v.permanentUrl, '#14231b')
  const about = introOf(v, 120)
  const since = workingSince(v)
  const years = since ? new Date().getFullYear() - since : 0
  const offer = highlights(v)
  const action = (key: QuickAction['key']) => v.quickActions.find((a) => a.key === key)
  const link = (a: QuickAction) => ({ href: a.href, 'data-action': a.key, ...(a.external ? { target: '_blank', rel: 'noopener noreferrer' } : {}) })
  const map = action('map')

  const small = (['call', 'whatsapp', 'email', 'website'] as const).map(action).filter((a): a is QuickAction => !!a)
  const tiles: { key: string; className?: string; node: ReactNode }[] = [
    { key: 'photo', className: s.photo, node: <Portrait v={v} /> },
    {
      key: 'name',
      className: s.name,
      node: (
        <>
          <h1 style={fit(v.fullName, 5)}>{v.fullName}</h1>
          <p>{[v.designation, v.company].filter(Boolean).join(', ')}</p>
        </>
      ),
    },
  ]
  if (about) tiles.push({ key: 'about', className: s.about, node: <p>{about}</p> })
  for (const a of small)
    tiles.push({
      key: a.key,
      className: s.contact,
      node: (
        <a {...link(a)}>
          <ActionIcon kind={a.key} size={26} />
          <span>{a.label}</span>
        </a>
      ),
    })
  if (map)
    tiles.push({
      key: 'map',
      className: s.map,
      node: (
        <a {...link(map)} aria-label={`Directions to ${placeOf(v)}`}>
          <ActionIcon kind="map" size={36} />
          <b>{placeOf(v)}</b>
        </a>
      ),
    })
  if (years > 1)
    tiles.push({
      key: 'years',
      className: s.years,
      node: (
        <>
          <b>{years}</b>
          <span>years of experience</span>
        </>
      ),
    })
  if (offer.names.length)
    tiles.push({
      key: 'offer',
      className: s.offer,
      node: (
        <>
          <b>{offer.title}</b>
          <ul>
            {offer.names.slice(0, 3).map((n, i) => (
              <li key={i}>
                <ArrowUpRight size={15} aria-hidden /> <span>{n}</span>
              </li>
            ))}
          </ul>
        </>
      ),
    })
  if (qr && v.show('qr')) tiles.push({ key: 'qr', className: s.qr, node: <img src={qr} alt="QR code of this profile" /> })
  // An odd number of half-width tiles would leave a hole: the last one gets the whole width.
  const halves = tiles.filter((t) => t.className && [s.map, s.years, s.offer, s.qr].includes(t.className))
  if (halves.length % 2) halves.at(-1)!.className = cx(halves.at(-1)!.className, s.wide)
  if (props.actions) tiles.push({ key: 'actions', className: s.actions, node: props.actions })

  return (
    <div className={cx(s.page, still && s.still)} style={v.style}>
      <header className={s.board} data-contacts={small.length}>
        {tiles.map((t, i) => (
          <div key={t.key} className={cx(s.tile, t.className)} style={{ '--i': i } as CSSProperties}>
            {t.node}
          </div>
        ))}
      </header>
      <ProfileSections v={v} still={still} />
    </div>
  )
}
