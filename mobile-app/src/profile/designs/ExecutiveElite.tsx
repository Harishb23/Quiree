import { ScrollView, View, type ViewStyle } from 'react-native'
import { Easing, FadeInDown } from 'react-native-reanimated'
import type { ReactNode } from 'react'
import { Award, Briefcase, FolderKanban, Quote, type LucideIcon } from '@/components/ui/icons'
import { MotionView } from '@/components/ui/MotionView'
import { ActionIcon, ActionTap, Fill, Portrait, Reveal, Socials, T, Tap, VideoBlock } from '../kit'
import { useProfileView, yearsOfExperience, type DesignProps } from '../view'

const BLACK = '#0b0b0c'
const GOLD_SOFT = '#e6cf94'
const MUTED = '#a39e93'
const line = 'rgba(201,162,77,0.25)'

/**
 * Pro · Executive Elite: black, charcoal and gold with a cinematic cover, an at-a-glance strip, distinctions,
 * a gold timeline and a sideways-scrolling portfolio.
 */
export default function ExecutiveElite(props: DesignProps) {
  const v = useProfileView(props, 'inter', 'cormorant', ['cormorant'])
  const { data, mode } = v
  const gold = v.primary ?? '#c9a24d'
  const serif = v.face('cormorant', 600)
  const years = yearsOfExperience(mode)
  const stats = [
    years > 0 && { value: `${years}+`, label: 'Years of leadership' },
    data.projects.length > 0 && { value: String(data.projects.length), label: 'Key projects' },
    data.achievements.length > 0 && { value: String(data.achievements.length), label: 'Recognitions' },
    data.services.length > 0 && { value: String(data.services.length), label: 'Advisory areas' },
  ].filter((s) => !!s)

  const intro = (order: number, children: ReactNode, style?: ViewStyle) => (
    <MotionView entering={v.still ? undefined : FadeInDown.duration(900).delay(100 + order * 120).easing(Easing.bezier(0.22, 1, 0.36, 1))} style={style}>
      {children}
    </MotionView>
  )
  const section = (title: string, icon: LucideIcon | null, body: ReactNode) => {
    const Icon = icon
    return (
      <Reveal v={v} style={{ marginTop: 56 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 22 }}>
          {Icon && <Icon size={16} color={gold} />}
          <T heading f={v.font(600)} s={12} c={gold} ls={3.4} up>
            {title}
          </T>
          <View style={{ flex: 1, height: 1, backgroundImage: 'linear-gradient(90deg, rgba(201,162,77,0.5), rgba(201,162,77,0))' }} />
        </View>
        {body}
      </Reveal>
    )
  }

  return (
    <View style={{ flexGrow: 1, backgroundColor: BLACK }}>
      {v.background && <Fill uri={v.background} />}
      <View style={{ minHeight: v.still ? undefined : 540, justifyContent: 'flex-end', overflow: 'hidden' }}>
        {v.cover ? (
          <Fill uri={v.cover} />
        ) : (
          <View style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(520px 300px at 70% -10%, rgba(201, 162, 77, 0.26), rgba(201, 162, 77, 0) 60%), linear-gradient(160deg, #222222 0%, #0b0b0c 70%)' }} />
        )}
        <View style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(180deg, rgba(11,11,12,0.2) 0%, rgba(11,11,12,0.75) 55%, #0b0b0c 100%)' }} />
        <View style={{ alignItems: 'center', paddingHorizontal: 22, paddingTop: 84, paddingBottom: 34 }}>
          {intro(
            0,
            <View style={{ padding: 3, borderRadius: 66, backgroundColor: gold, backgroundImage: v.primary ? undefined : 'linear-gradient(135deg, #f2dea6, #c9a24d 40%, #6b5420 70%, #f2dea6)', boxShadow: '0 20px 50px -10px rgba(201,162,77,0.45)' }}>
              <Portrait v={v} size={126} radius={63} bg="#161618" fg={GOLD_SOFT} font={v.face('playfair', 700)} textSize={40} />
            </View>,
            { marginBottom: 22 },
          )}
          {intro(1, <T f={v.font(600)} s={11} c={gold} ls={3.4} up a="center">{mode.modeName}</T>, { marginBottom: 10 })}
          {intro(2, <T heading f={v.head(600)} s={44} c="#ece7dc" lh={1.02} a="center">{v.fullName}</T>)}
          {intro(
            3,
            <T f={v.font()} s={15} c={MUTED} ls={0.6} a="center">
              {v.designation}
              {v.company ? <T f={v.font()} s={15} c={MUTED}><T f={v.font()} s={9} c={gold}>{'   ◆   '}</T>{v.company}</T> : null}
            </T>,
            { marginTop: 14 },
          )}
          {intro(
            4,
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>
              {v.quickActions.map((a, i) => (
                <ActionTap key={a.key} action={a} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 18, paddingVertical: 12, borderRadius: v.radius ?? 2, borderWidth: 1, borderColor: i ? 'rgba(201,162,77,0.55)' : gold, backgroundColor: i ? 'rgba(201,162,77,0.06)' : gold }}>
                  <ActionIcon kind={a.key} size={16} color={i ? GOLD_SOFT : BLACK} />
                  <T f={v.font(600)} s={13} c={i ? GOLD_SOFT : BLACK} ls={1} up>
                    {a.label}
                  </T>
                </ActionTap>
              ))}
            </View>,
            { marginTop: 26 },
          )}
          <Socials v={v} color={MUTED} style={{ justifyContent: 'center', gap: 14, marginTop: 18 }} item={{ width: 36, height: 36 }} />
        </View>
      </View>

      {stats.length > 0 && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', borderTopWidth: 1, borderBottomWidth: 1, borderColor: line }}>
          {stats.map((s, i) => (
            <View key={s.label} style={{ width: '50%', flexGrow: 1, alignItems: 'center', paddingVertical: 20, paddingHorizontal: 12, borderLeftWidth: i % 2 ? 1 : 0, borderTopWidth: i > 1 ? 1 : 0, borderColor: 'rgba(201,162,77,0.14)' }}>
              <T f={serif} s={34} c={gold} lh={1.15}>
                {s.value}
              </T>
              <T f={v.font()} s={11} c={MUTED} ls={1.7} up a="center">
                {s.label}
              </T>
            </View>
          ))}
        </View>
      )}

      <View style={{ paddingHorizontal: 22, paddingBottom: 36 }}>
        {v.show('about') && data.summary && (
          <Reveal v={v} style={{ marginTop: 48, alignItems: 'center' }}>
            <View style={{ alignItems: 'center', marginBottom: 12 }}>
              <Quote size={28} color={gold} />
            </View>
            <T f={serif} s={22} c="#f3eee2" lh={1.5} a="center">
              {data.summary}
            </T>
          </Reveal>
        )}

        {v.video && section('In conversation', null, <VideoBlock v={v} color={gold} style={{ borderWidth: 1, borderColor: 'rgba(201,162,77,0.3)', borderRadius: 4 }} />)}

        {v.show('achievements') &&
          data.achievements.length > 0 &&
          section(
            'Distinctions',
            Award,
            <View style={{ gap: 14 }}>
              {data.achievements.map((a, i) => (
                <View key={i} style={{ backgroundColor: '#1a1a1d', borderWidth: 1, borderColor: 'rgba(201,162,77,0.18)', borderRadius: 4, padding: 22 }}>
                  <T f={serif} s={22} c={gold}>
                    {String(i + 1).padStart(2, '0')}
                  </T>
                  <T f={v.font(700)} s={17} c="#ffffff" style={{ marginTop: 8 }}>
                    {a.title}
                  </T>
                  {a.description && (
                    <T f={v.font()} s={14} c={MUTED} lh={1.6} style={{ marginTop: 6 }}>
                      {a.description}
                    </T>
                  )}
                  {!!a.dateLabel && (
                    <T f={v.font()} s={12} c={gold} ls={1.2} style={{ marginTop: 10 }}>
                      {a.dateLabel}
                    </T>
                  )}
                </View>
              ))}
            </View>,
          )}

        {v.show('experience') &&
          data.experiences.length > 0 &&
          section(
            'Leadership journey',
            Briefcase,
            <View style={{ borderLeftWidth: 1, borderLeftColor: 'rgba(201,162,77,0.35)', marginLeft: 4 }}>
              {data.experiences.map((w, i) => (
                <View key={i} style={{ paddingLeft: 26, paddingBottom: i === data.experiences.length - 1 ? 0 : 30 }}>
                  <View style={{ position: 'absolute', left: -5, top: 5, width: 9, height: 9, backgroundColor: gold, transform: [{ rotate: '45deg' }] }} />
                  {!!w.dateRange && (
                    <T f={v.font()} s={12} c={gold} ls={1.6} up>
                      {w.dateRange}
                    </T>
                  )}
                  <T f={serif} s={21} c="#ffffff" lh={1.25} style={{ marginTop: 6 }}>
                    {w.title}
                  </T>
                  <T f={v.font()} s={14} c={GOLD_SOFT}>
                    {w.company}
                  </T>
                  {w.description && (
                    <T f={v.font()} s={14} c={MUTED} lh={1.65} style={{ marginTop: 8 }}>
                      {w.description}
                    </T>
                  )}
                  {w.bullets.length > 0 && (
                    <View style={{ marginTop: 10, gap: 5 }}>
                      {w.bullets.slice(0, 4).map((b, j) => (
                        <View key={j} style={{ flexDirection: 'row', gap: 10 }}>
                          <View style={{ width: 4, height: 4, borderRadius: 2, marginTop: 9, backgroundColor: gold }} />
                          <T f={v.font()} s={14} c={MUTED} lh={1.6} style={{ flex: 1 }}>
                            {b}
                          </T>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              ))}
            </View>,
          )}

        {v.show('projects') &&
          data.projects.length > 0 &&
          section(
            'Portfolio',
            FolderKanban,
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -22 }} contentContainerStyle={{ gap: 14, paddingHorizontal: 22 }} snapToInterval={274} decelerationRate="fast">
              {data.projects.map((p, i) => (
                <View key={i} style={{ width: 260, backgroundColor: '#161618', borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)', borderTopWidth: 2, borderTopColor: gold, borderRadius: 4, padding: 22 }}>
                  <T f={serif} s={22} c={gold}>
                    {String(i + 1).padStart(2, '0')}
                  </T>
                  <T f={v.font(700)} s={18} c="#ffffff" lh={1.25} style={{ marginTop: 10 }}>
                    {p.title}
                  </T>
                  {p.role && (
                    <T f={v.font()} s={14} c={GOLD_SOFT} style={{ marginTop: 4 }}>
                      {p.role}
                    </T>
                  )}
                  {(p.outcome || p.description) && (
                    <T f={v.font()} s={14} c={p.outcome ? '#f3eee2' : MUTED} lh={1.6} style={{ marginTop: 10 }}>
                      {p.outcome || p.description}
                    </T>
                  )}
                  {p.href && (
                    <Tap href={p.href} label={`View project ${p.title}`} style={{ marginTop: 14, minHeight: 30, justifyContent: 'center' }}>
                      <T f={v.font()} s={13} c={gold} ls={0.8}>
                        View project →
                      </T>
                    </Tap>
                  )}
                </View>
              ))}
            </ScrollView>,
          )}

        {v.show('services') &&
          data.services.length > 0 &&
          section(
            'Advisory',
            null,
            data.services.map((sv, i) => (
              <View key={i} style={{ paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.07)', gap: 4 }}>
                <T f={v.font(700)} s={16} c="#ffffff">
                  {sv.name}
                </T>
                {sv.description && (
                  <T f={v.font()} s={14} c={MUTED} lh={1.55}>
                    {sv.description}
                  </T>
                )}
              </View>
            )),
          )}
      </View>
      <View style={{ alignItems: 'center', gap: 10, paddingHorizontal: 22, paddingTop: 20, paddingBottom: 34 }}>
        <T f={v.font()} s={12} c={MUTED} ls={1.4} up>
          {v.fullName}
        </T>
        <View style={{ width: 40, height: 1, backgroundColor: gold }} />
        <T f={v.font()} s={11} c={MUTED} ls={1} a="center">
          {data.profileUrlLabel}
        </T>
      </View>
    </View>
  )
}
