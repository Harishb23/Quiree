import { useEffect, useRef, useState } from 'react'
import type { TemplateProps } from '../types'
import { prefersReducedMotion, stagger } from '../../lib/motion'
import { type ProfileView, useProfileView } from '../kit/useProfileView'
import { ProfileSections } from '../kit/ProfileSections'
import { ActionIcon, cx } from '../kit/parts'
import { fit, useFonts, workingSince } from '../kit/premium'
import s from './PlayerOne.module.scss'

const DOTS = 40

/** The photo as large pixels. Until it is loaded, and without one, the initials. */
function PixelPhoto({ v }: { v: ProfileView }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [drawn, setDrawn] = useState(false)
  useEffect(() => {
    if (!v.photo) return
    let gone = false
    const img = new Image()
    img.onload = () => {
      const g = ref.current?.getContext('2d')
      if (gone || !g) return
      const side = Math.min(img.width, img.height)
      g.imageSmoothingQuality = 'high'
      g.drawImage(img, (img.width - side) / 2, (img.height - side) * 0.15, side, side, 0, 0, DOTS, DOTS)
      setDrawn(true)
    }
    img.src = v.photo
    return () => {
      gone = true
    }
  }, [v.photo])
  return (
    <span className={s.photo} role="img" aria-label={v.fullName}>
      {!drawn && <b aria-hidden>{v.initials}</b>}
      {v.photo && <canvas ref={ref} width={DOTS} height={DOTS} data-drawn={drawn || undefined} />}
    </span>
  )
}

interface Row {
  name: string
  level?: number | null
}

/** Pro · Player One — a retro console: its screen switches on and shows skills, projects and jobs; the pad turns the pages. */
export default function PlayerOne(props: TemplateProps) {
  useFonts('Pixelify Sans:wght@400;500;600;700')
  const v = useProfileView(props)
  const still = props.compact
  const [at, setAt] = useState(0)
  const rest = useRef<HTMLDivElement>(null)
  const since = workingSince(v)
  const years = since ? new Date().getFullYear() - since : 0
  const screens: { title: string; rows: Row[] }[] = [
    { title: 'Skills', rows: v.show('skills') ? v.mode.skills : [] },
    { title: 'Projects', rows: v.show('projects') ? v.data.projects.map((p) => ({ name: p.title })) : [] },
    { title: 'Services', rows: v.show('services') ? v.data.services : [] },
    { title: 'Career', rows: v.show('experience') ? v.data.experiences.map((x) => ({ name: x.title })) : [] },
    { title: 'Awards', rows: v.show('achievements') ? v.data.achievements.map((a) => ({ name: a.title })) : [] },
  ].filter((x) => x.rows.length > 0)
  const page = screens[at % Math.max(1, screens.length)]
  const turn = (by: number) => setAt((n) => (n + by + screens.length) % screens.length)
  const scroll = (el: Element | null) => el?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
  const top = useRef<HTMLElement>(null)
  const round = v.quickActions.slice(0, 2)
  const pills = v.quickActions.slice(2)
  return (
    <div className={cx(s.page, still && s.still)} style={v.style}>
      <header className={s.top} ref={top}>
        <div className={s.console}>
          <div className={s.bezel}>
            <div className={s.screen}>
              <p className={s.line}>
                <span>Player one</span>
                {years > 0 && <span>Level {years}</span>}
              </p>
              <div className={s.who}>
                <PixelPhoto v={v} />
                <div>
                  <h1 style={fit(v.fullName, 6)}>{v.fullName}</h1>
                  <p>{[v.designation, v.company].filter(Boolean).join(', ')}</p>
                </div>
              </div>
              {page && (
                <div className={s.list} key={page.title} aria-live="polite">
                  <p className={s.line}>
                    <b>{page.title}</b>
                    {screens.length > 1 && (
                      <span>
                        {(at % screens.length) + 1}/{screens.length}
                      </span>
                    )}
                  </p>
                  <ul>
                    {page.rows.slice(0, 5).map((row, i) => (
                      <li key={i} style={stagger(i)}>
                        <span>{row.name}</span>
                        {!!row.level && <i style={{ width: `${Math.max(1, Math.round(row.level / 10)) * 9}px` }} aria-hidden />}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
          <div className={s.pad}>
            <div className={s.cross}>
              <button type="button" aria-label="Back to the top" onClick={() => scroll(top.current)} />
              <button type="button" aria-label="Previous screen" disabled={screens.length < 2} onClick={() => turn(-1)} />
              <button type="button" aria-label="Next screen" disabled={screens.length < 2} onClick={() => turn(1)} />
              <button type="button" aria-label="Show everything" onClick={() => scroll(rest.current)} />
            </div>
            <nav className={s.buttons} aria-label="Contact">
              <div>
                {round.map((a) => (
                  <a key={a.key} href={a.href} data-action={a.key} {...(a.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                    <ActionIcon kind={a.key} size={27} />
                    <span>{a.label}</span>
                  </a>
                ))}
              </div>
              {pills.length > 0 && (
                <p>
                  {pills.map((a) => (
                    <a key={a.key} href={a.href} data-action={a.key} {...(a.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                      <ActionIcon kind={a.key} size={16} /> {a.label}
                    </a>
                  ))}
                </p>
              )}
            </nav>
            {props.actions && <div className={s.actions}>{props.actions}</div>}
          </div>
        </div>
      </header>
      <div ref={rest}>
        <ProfileSections v={v} still={still} className={s.rest} />
      </div>
    </div>
  )
}
