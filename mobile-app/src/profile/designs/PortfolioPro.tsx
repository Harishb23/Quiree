import type { ReactNode } from 'react'
import { View } from 'react-native'
import { Image } from 'expo-image'
import { ArrowUpRight, Quote } from '@/components/ui/icons'
import { ActionIcon, ActionTap, Fill, Portrait, Reveal, Socials, T, Tap, VideoBlock } from '../kit'
import { useProfileView, type DesignProps } from '../view'

const INK = '#0e0e0e'
const PAPER = '#f4f1ea'
const MUTED = '#6c675d'
const LINE = '#e2dccf'
const TESTIMONIAL = /testimonial|review|feedback|client|said|recommend/i

/** Pro · Creative Portfolio Pro: editorial, with an oversized intro, a featured project and a big "Let's talk". */
export default function PortfolioPro(props: DesignProps) {
  const v = useProfileView(props, 'inter', 'inter', ['mono'])
  const { data } = v
  const accent = v.primary ?? '#ff4f1f'
  const [featured, ...rest] = data.projects
  const testimonials = data.customSections.filter((c) => TESTIMONIAL.test(c.title))
  const otherCustom = data.customSections.filter((c) => !TESTIMONIAL.test(c.title))
  const email = v.quickActions.find((a) => a.key === 'email')
  const skills = data.skillGroups.flatMap((g) => g.items)

  const label = (text: string) => (
    <T f={v.font(600)} s={11} c={MUTED} ls={2.2} up>
      {text}
    </T>
  )
  const section = (title: string, body: ReactNode, key?: string) => (
    <Reveal key={key ?? title} v={v} style={{ marginTop: 52 }}>
      <View style={{ paddingBottom: 12, marginBottom: 18, borderBottomWidth: 1, borderBottomColor: '#d9d3c6' }}>
        <T heading f={v.font(700)} s={13} c={INK} ls={2.6} up>
          {title}
        </T>
      </View>
      {body}
    </Reveal>
  )
  const facts = featured
    ? [
        featured.role && { k: 'Role', d: featured.role },
        featured.tech.length > 0 && { k: 'Tools', d: featured.tech.join(', ') },
        featured.outcome && featured.description && { k: 'Outcome', d: featured.outcome },
      ].filter((f) => !!f)
    : []

  const tile = (p: (typeof rest)[number], i: number) => {
    const tone = i % 3
    const ink = tone === 1 ? INK : tone === 2 ? '#ffffff' : PAPER
    return (
      <Tap key={i} href={p.href} label={p.title} style={{ minHeight: tone === 0 ? 210 : 150, justifyContent: 'flex-end', padding: 16, backgroundColor: tone === 1 ? '#d9d3c6' : tone === 2 ? accent : INK }}>
        <T f={v.face('mono')} s={12} c={ink} style={{ position: 'absolute', top: 14, left: 16, opacity: 0.7 }}>
          {String(i + 2).padStart(2, '0')}
        </T>
        <T f={v.font(700)} s={18} c={ink} lh={1.16}>
          {p.title}
        </T>
        {p.role && (
          <T f={v.font()} s={13} c={ink} style={{ marginTop: 4, opacity: 0.75 }}>
            {p.role}
          </T>
        )}
      </Tap>
    )
  }

  return (
    <View style={{ flexGrow: 1, backgroundColor: PAPER }}>
      {v.background && <Fill uri={v.background} />}
      <View style={{ paddingHorizontal: 20, paddingTop: 38 }}>
        {label(`Portfolio — ${new Date().getFullYear()}`)}
        <T heading f={v.head(800)} s={62} c={INK} lh={1} ls={-2.6} style={{ marginTop: 14 }}>
          {v.firstName}
          <T f={v.head(800)} s={62} c={accent} lh={1}>.</T>
        </T>
        <T f={v.font()} s={21} c={MUTED} style={{ marginTop: 10 }}>
          {v.designation}
        </T>
        {v.show('about') && data.summary && (
          <T f={v.font()} s={17} c="#2e2b26" lh={1.65} style={{ marginTop: 20 }}>
            {data.summary}
          </T>
        )}
        <View style={{ marginTop: 28, marginBottom: 18 }}>
          {v.cover ? (
            <Image source={{ uri: v.cover }} style={{ width: '100%', aspectRatio: 4 / 3, borderRadius: 2 }} contentFit="cover" />
          ) : (
            <View style={{ width: '100%', height: 150, borderRadius: 2, backgroundColor: '#e7e2d6', backgroundImage: 'linear-gradient(135deg, #e7e2d6 0%, #ece8de 45%, #dcd6c8 100%)' }} />
          )}
          <Portrait v={v} size={104} radius={52} bg={INK} fg={PAPER} border={{ width: 6, color: PAPER }} style={{ position: 'absolute', left: -8, bottom: -20 }} />
        </View>
      </View>

      <View style={{ paddingHorizontal: 20 }}>
        {v.show('projects') && featured && (
          <Reveal v={v} style={{ marginTop: 56, paddingTop: 26, borderTopWidth: 2, borderTopColor: INK }}>
            {label('Featured project')}
            <T heading f={v.head(800)} s={34} c={INK} lh={1.04} ls={-1} style={{ marginTop: 12, marginBottom: 18 }}>
              {featured.title}
            </T>
            <T f={v.font()} s={17} c={INK} lh={1.7}>
              {featured.description ?? featured.outcome}
            </T>
            {facts.length > 0 && (
              <View style={{ gap: 8, marginTop: 18 }}>
                {facts.map((f) => (
                  <View key={f.k} style={{ flexDirection: 'row', gap: 16 }}>
                    <T f={v.font()} s={14} c={MUTED} style={{ width: 70 }}>
                      {f.k}
                    </T>
                    <T f={v.font()} s={14} c={INK} style={{ flex: 1 }}>
                      {f.d}
                    </T>
                  </View>
                ))}
              </View>
            )}
            {featured.href && (
              <Tap href={featured.href} label="View case study" style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 18, paddingBottom: 5, borderBottomWidth: 2, borderBottomColor: accent }}>
                <T f={v.font(700)} s={15} c={INK}>
                  View case study
                </T>
                <ArrowUpRight size={16} color={INK} />
              </Tap>
            )}
          </Reveal>
        )}

        {v.show('projects') &&
          rest.length > 0 &&
          section(
            'More work',
            <View style={{ flexDirection: 'row', gap: 10 }}>
              {[0, 1].map((column) => (
                <View key={column} style={{ flex: 1, gap: 10 }}>
                  {rest.map((p, i) => (i % 2 === column ? tile(p, i) : null))}
                </View>
              ))}
            </View>,
          )}

        {v.video && section('Showreel', <VideoBlock v={v} color={INK} title="Showreel" style={{ borderRadius: 2 }} />)}

        {v.show('skills') &&
          skills.length > 0 &&
          section(
            'Capabilities',
            <View style={{ gap: 12 }}>
              {skills.slice(0, 10).map((k) => (
                <View key={k.name} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <T f={v.font()} s={14} c={INK} style={{ flex: 1 }}>
                    {k.name}
                  </T>
                  <View style={{ flex: 1.2, height: 6, backgroundColor: LINE }}>
                    <View style={{ height: 6, width: `${Math.min(100, Math.max(25, k.level ?? 75))}%`, backgroundColor: INK }} />
                  </View>
                </View>
              ))}
            </View>,
          )}

        {v.show('achievements') &&
          data.achievements.length > 0 &&
          section(
            'Recognition',
            data.achievements.map((a, i) => (
              <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: LINE }}>
                <T f={v.font(700)} s={15} c={INK} style={{ flex: 1 }}>
                  {a.title}
                </T>
                <T f={v.font()} s={13} c={MUTED}>
                  {a.dateLabel}
                </T>
              </View>
            )),
          )}

        {v.show('experience') &&
          data.experiences.length > 0 &&
          section(
            'Experience',
            data.experiences.map((w, i) => (
              <View key={i} style={{ paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: LINE, gap: 2 }}>
                {!!w.dateRange && (
                  <T f={v.font()} s={13} c={MUTED}>
                    {w.dateRange}
                  </T>
                )}
                <T f={v.font(700)} s={15} c={INK}>
                  {w.title}
                </T>
                <T f={v.font()} s={15} c={INK}>
                  {w.company}
                </T>
              </View>
            )),
          )}

        {v.show('custom') &&
          testimonials.length > 0 &&
          section(
            'Kind words',
            <View style={{ gap: 14 }}>
              {testimonials.map((t, i) => (
                <View key={i} style={{ backgroundColor: '#ffffff', padding: 22 }}>
                  <Quote size={24} color={accent} />
                  <T f={v.font()} s={17} c={INK} lh={1.55} style={{ marginTop: 10, marginBottom: 12 }}>
                    {t.content}
                  </T>
                  <T f={v.font()} s={13} c={MUTED}>
                    {t.title}
                  </T>
                </View>
              ))}
            </View>,
          )}
        {v.show('custom') &&
          otherCustom.map((c, i) =>
            section(
              c.title,
              <T f={v.font()} s={15} c={INK} lh={1.7}>
                {c.content}
              </T>,
              `custom-${i}`,
            ),
          )}
      </View>

      <View style={{ marginTop: 64, marginHorizontal: 20, paddingTop: 36, paddingBottom: 46, borderTopWidth: 2, borderTopColor: INK }}>
        {label('Have a project in mind?')}
        <Tap href={email?.href} meta={{ action: 'email' }} label="Let’s talk" style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8, marginBottom: 20 }}>
          <T f={v.head(800)} s={46} c={INK} lh={1.1} ls={-1.8}>
            Let’s talk
          </T>
          {email && <ArrowUpRight size={34} color={accent} />}
        </Tap>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 22, rowGap: 10 }}>
          {v.quickActions.map((a) => (
            <ActionTap key={a.key} action={a} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 34 }}>
              <ActionIcon kind={a.key} size={16} color={INK} />
              <T f={v.font(600)} s={15} c={INK}>
                {a.label}
              </T>
            </ActionTap>
          ))}
        </View>
        <Socials v={v} color={INK} style={{ gap: 8, marginTop: 14 }} item={{ width: 40, height: 40, borderWidth: 1, borderColor: INK }} />
      </View>
    </View>
  )
}
