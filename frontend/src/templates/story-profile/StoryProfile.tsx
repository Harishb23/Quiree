import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import type { TemplateProps } from '../types'
import { prefersReducedMotion, stagger } from '../../lib/motion'
import { useProfileView } from '../kit/useProfileView'
import { EntryTitle, profileLists } from '../kit/ProfileSections'
import { QuickActions, SocialIcons, VideoBlock, cx } from '../kit/parts'
import s from './StoryProfile.module.scss'

const STORY_MS = 6000
const PER_STORY = 3

/**
 * Pro · Story Profile — full-screen pages to tap through, like stories. They go on by themselves until the visitor
 * takes over; the contact buttons stay in reach on every page.
 */
export default function StoryProfile(props: TemplateProps) {
  const v = useProfileView(props)
  const { data } = v
  const still = !!props.compact
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(() => !still && !prefersReducedMotion())
  const [held, setHeld] = useState(false)
  const root = useRef<HTMLElement>(null)

  const about = v.show('about') ? (data.summary ?? data.businessDescription) : null
  const stories: { key: string; label: string; body: ReactNode }[] = [
    {
      key: 'hello',
      label: 'Hello',
      body: (
        <div className={s.hello}>
          <h1>{v.fullName}</h1>
          <p>{[v.designation, v.company].filter(Boolean).join(' · ')}</p>
        </div>
      ),
    },
  ]
  if (about) stories.push({ key: 'about', label: 'About', body: <p className={cx(s.big, about.length > 170 && s.long)}>{about}</p> })
  if (v.video) stories.push({ key: 'video', label: 'Video', body: <VideoBlock v={v} className={s.video} /> })
  for (const list of profileLists(v, false)) {
    for (let from = 0; from < list.entries.length; from += PER_STORY) {
      stories.push({
        key: `${list.key}-${from}`,
        label: list.title,
        body: (
          <>
            <h2>{list.title}</h2>
            <ul className={s.entries}>
              {list.entries.slice(from, from + PER_STORY).map((entry, i) => (
                <li key={i} style={stagger(i)}>
                  <h3>
                    <EntryTitle entry={entry} />
                  </h3>
                  {entry.meta && <span>{entry.meta}</span>}
                  {entry.text && <p>{entry.text}</p>}
                </li>
              ))}
            </ul>
          </>
        ),
      })
    }
  }
  if (v.show('skills') && v.mode.skills.length > 0)
    stories.push({
      key: 'skills',
      label: 'Skills',
      body: (
        <>
          <h2>Skills</h2>
          <ul className={s.chips}>
            {v.mode.skills.map((skill, i) => (
              <li key={i} style={stagger(Math.min(i, 14))}>
                {skill.name}
              </li>
            ))}
          </ul>
        </>
      ),
    })
  if (v.show('custom'))
    data.customSections.forEach((section, i) =>
      stories.push({
        key: `custom-${i}`,
        label: section.title,
        body: (
          <>
            <h2>{section.title}</h2>
            <p className={cx(s.big, s.long)}>{section.content}</p>
          </>
        ),
      }),
    )
  stories.push({
    key: 'connect',
    label: 'Contact',
    body: (
      <>
        <h2 className={s.connect}>Let’s talk.</h2>
        <SocialIcons v={v} className={s.social} withLabels />
      </>
    ),
  })

  const last = stories.length - 1
  const at = Math.min(index, last)
  const running = playing && !held && at < last

  useEffect(() => {
    if (!running) return
    const t = window.setTimeout(() => setIndex(at + 1), STORY_MS)
    return () => window.clearTimeout(t)
  }, [running, at])

  // Not while the page is in a background tab or scrolled away.
  useEffect(() => {
    const el = root.current
    if (still || !el || typeof IntersectionObserver === 'undefined') return
    const onVisible = () => setHeld(document.hidden)
    const io = new IntersectionObserver(([entry]) => setHeld(!entry!.isIntersecting), { threshold: 0.4 })
    io.observe(el)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [still])

  /** The visitor leads from now on. */
  const go = (to: number) => {
    setPlaying(false)
    setIndex(Math.max(0, Math.min(last, to)))
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') go(at + 1)
    else if (e.key === 'ArrowLeft') go(at - 1)
  }
  /** A tap on the left third goes back, anywhere else on; links and buttons keep their own meaning. */
  const onTap = (e: MouseEvent<HTMLElement>) => {
    if (still || (e.target as Element).closest('a, button, iframe, [data-dock]')) return
    const r = e.currentTarget.getBoundingClientRect()
    go((e.clientX - r.left) / r.width < 0.33 ? at - 1 : at + 1)
  }

  const picture = v.photo ?? v.cover
  return (
    <div className={cx(s.page, still && s.still)} style={v.style}>
      <section ref={root} className={s.deck} aria-roledescription="carousel" aria-label={`${v.fullName}: stories`} onKeyDown={onKey} onClick={onTap}>
        {stories.map((story, i) => (
          <article
            key={story.key}
            className={s.story}
            data-look={i === 0 ? 'hello' : story.key === 'connect' ? 'connect' : i % 4}
            data-at={still || i === at ? 'now' : i < at ? 'before' : 'after'}
            aria-label={`${story.label}, ${i + 1} of ${stories.length}`}
            inert={!still && i !== at}
          >
            {i === 0 && picture ? <img className={s.picture} src={picture} alt="" /> : <span className={s.shape} aria-hidden />}
            {i === 0 && !picture && (
              <span className={s.initials} aria-hidden>
                {v.initials}
              </span>
            )}
            <div className={s.body}>{story.body}</div>
          </article>
        ))}

        {!still && (
          <>
            <div className={s.bars} aria-hidden>
              {stories.map((story, i) => (
                <i key={story.key} data-state={i < at ? 'done' : i > at ? undefined : playing && at < last ? 'run' : 'done'} data-held={held || undefined} />
              ))}
            </div>
            <button type="button" className={s.back} onClick={() => go(at - 1)} disabled={at === 0} aria-label="Previous">
              <ChevronLeft aria-hidden />
            </button>
            <button type="button" className={s.next} onClick={() => go(at + 1)} disabled={at === last} aria-label="Next">
              <ChevronRight aria-hidden />
            </button>
            {at < last && (
              <button type="button" className={s.play} onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Pause' : 'Play'}>
                {playing ? <Pause size={17} aria-hidden /> : <Play size={17} aria-hidden />}
              </button>
            )}
          </>
        )}
        <div className={s.dock} data-dock>
          <QuickActions v={v} className={s.quick} itemClassName={s.action} showLabels={false} iconSize={21} />
          {props.actions && <div className={s.actions}>{props.actions}</div>}
        </div>
      </section>
    </div>
  )
}
