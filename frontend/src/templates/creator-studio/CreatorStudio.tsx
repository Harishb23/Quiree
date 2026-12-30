import { ArrowUpRight, Mail, Sparkles } from 'lucide-react'
import { BrandIcon } from '../../components/ui/BrandIcon'
import { FadeImg } from '../../components/ui/FadeImg'
import type { TemplateProps } from '../types'
import { useProfileView } from '../kit/useProfileView'
import { Portrait, QuickActions, Reveal, VideoBlock, cx } from '../kit/parts'
import s from './CreatorStudio.module.scss'

const TILE_COLORS = ['#FF5C8A', '#FFB020', '#3B82F6', '#10B981', '#8B5CF6', '#F97316']

/**
 * Pro · Creator Studio — playful, colourful creator hub: sticker-style header, video intro, a social hub of
 * colour tiles, "latest work" media cards and collaboration chips.
 */
export default function CreatorStudio(props: TemplateProps) {
  const v = useProfileView(props)
  const { data } = v
  const still = props.compact
  const email = v.quickActions.find((a) => a.key === 'email')
  const collabs = [...data.services.map((x) => x.name), ...data.achievements.map((a) => a.title)]
  return (
    <div className={cx(s.page, still && s.still)} style={v.style}>
      <header className={s.header}>
        <span className={cx(s.blob, s.blobA)} aria-hidden />
        <span className={cx(s.blob, s.blobB)} aria-hidden />
        {v.cover && <FadeImg src={v.cover} alt="" className={s.cover} />}
        <div className={s.headInner}>
          <div className={s.sticker}>
            <Portrait v={v} className={s.avatar} />
            <span className={s.badge} aria-hidden>
              <Sparkles size={14} />
            </span>
          </div>
          <h1 className={s.name}>{v.fullName}</h1>
          <p className={s.tag}>{v.designation}</p>
          {v.show('about') && data.summary && <p className={s.bio}>{data.summary}</p>}
          {email && (
            <a href={email.href} className={s.cta} data-action="email">
              <Mail size={18} aria-hidden /> Work with me
            </a>
          )}
        </div>
      </header>

      <main className={s.main}>
        {v.video && (
          <Reveal className={s.block} disabled={still}>
            <h2 className={s.h2}>
              <span>▶</span> Watch my intro
            </h2>
            <VideoBlock v={v} className={s.video} />
          </Reveal>
        )}

        {v.show('social') && data.socialLinks.length > 0 && (
          <Reveal className={s.block} disabled={still}>
            <h2 className={s.h2}>
              <span>★</span> Find me everywhere
            </h2>
            <div className={s.hub}>
              {data.socialLinks.map((l, i) => (
                <a key={l.platform} href={l.href} target="_blank" rel="noopener noreferrer" data-social={l.platform} className={s.tile} style={{ background: TILE_COLORS[i % TILE_COLORS.length] }}>
                  <BrandIcon platform={l.platform} size={26} />
                  <span>{l.label}</span>
                  <ArrowUpRight className={s.tileArrow} size={18} aria-hidden />
                </a>
              ))}
            </div>
          </Reveal>
        )}

        {v.show('projects') && data.projects.length > 0 && (
          <Reveal className={s.block} disabled={still}>
            <h2 className={s.h2}>
              <span>●</span> Latest work
            </h2>
            <div className={s.media}>
              {data.projects.map((p, i) => {
                const body = (
                  <>
                    <div className={s.thumb} style={{ background: TILE_COLORS[(i + 2) % TILE_COLORS.length] }} aria-hidden>
                      <span>{p.title.slice(0, 1)}</span>
                    </div>
                    <div className={s.mediaBody}>
                      <h3>{p.title}</h3>
                      {(p.outcome || p.description) && <p>{p.outcome ?? p.description}</p>}
                      {p.tech.length > 0 && (
                        <div className={s.tags}>
                          {p.tech.slice(0, 3).map((t) => (
                            <span key={t}>#{t.replace(/\s+/g, '')}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                )
                return p.href ? (
                  <a key={i} href={p.href} target="_blank" rel="noopener noreferrer" className={s.card}>
                    {body}
                  </a>
                ) : (
                  <article key={i} className={s.card}>
                    {body}
                  </article>
                )
              })}
            </div>
          </Reveal>
        )}

        {collabs.length > 0 && (v.show('services') || v.show('achievements')) && (
          <Reveal className={s.block} disabled={still}>
            <h2 className={s.h2}>
              <span>✦</span> Collabs &amp; services
            </h2>
            <div className={s.chips}>
              {collabs.map((c, i) => (
                <span key={i} style={{ borderColor: TILE_COLORS[i % TILE_COLORS.length] }}>
                  {c}
                </span>
              ))}
            </div>
          </Reveal>
        )}

        <section className={s.block}>
          <QuickActions v={v} className={s.contacts} itemClassName={s.contact} />
          {props.actions && <div className={s.actions}>{props.actions}</div>}
        </section>
      </main>
    </div>
  )
}
