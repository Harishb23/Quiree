import type { ReactNode } from 'react'
import { useEffect } from 'react'
import { View, type ViewStyle } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated'
import { BrandIcon } from '@/components/ui/BrandIcon'
import { ArrowUpRight, Mail, Sparkles } from '@/components/ui/icons'
import { ActionIcon, ActionTap, Fill, hardShadow, Portrait, Reveal, T, Tap, VideoBlock } from '../kit'
import { useProfileView, type DesignProps } from '../view'

const INK = '#15121f'
const COLORS = ['#FF5C8A', '#FFB020', '#3B82F6', '#10B981', '#8B5CF6', '#F97316']

/** Slowly turning, breathing colour blob behind the header. */
function Blob({ still, style }: { still: boolean; style: ViewStyle }) {
  const calm = useReducedMotion()
  const t = useSharedValue(0)
  useEffect(() => {
    if (!still && !calm) t.set(withRepeat(withTiming(1, { duration: 9000, easing: Easing.inOut(Easing.quad) }), -1, true))
  }, [still, calm, t])
  const animated = useAnimatedStyle(() => ({ transform: [{ rotate: `${t.value * 14}deg` }, { scale: 1 + t.value * 0.08 }] }))
  return <Animated.View style={[{ position: 'absolute' }, style, animated]} />
}

/** Pro · Creator Studio: a playful hub with a sticker photo, colour tiles, latest work and collaborations. */
export default function CreatorStudio(props: DesignProps) {
  const v = useProfileView(props, 'space-grotesk')
  const { data } = v
  const violet = v.secondary ?? '#7c5cff'
  const email = v.quickActions.find((a) => a.key === 'email')
  const collabs = [...(v.show('services') ? data.services.map((x) => x.name) : []), ...(v.show('achievements') ? data.achievements.map((a) => a.title) : [])]
  const block = (mark: string, title: string, body: ReactNode) => (
    <Reveal v={v} style={{ marginTop: 34 }}>
      <T heading f={v.head(700)} s={22} c={INK} style={{ marginBottom: 14 }}>
        <T f={v.head(700)} s={22} c={violet}>{`${mark}  `}</T>
        {title}
      </T>
      {body}
    </Reveal>
  )
  return (
    <View style={{ flexGrow: 1, backgroundColor: '#fffaf2', paddingBottom: 38 }}>
      {v.background && <Fill uri={v.background} />}
      <View style={{ backgroundColor: v.primary ?? '#ffe3ec', overflow: 'hidden', alignItems: 'center', paddingHorizontal: 20, paddingTop: 40, paddingBottom: 34 }}>
        <Blob still={v.still} style={{ width: 220, height: 200, left: -60, top: -70, backgroundColor: '#ffb020', borderTopLeftRadius: 100, borderTopRightRadius: 118, borderBottomRightRadius: 92, borderBottomLeftRadius: 80 }} />
        <Blob still={v.still} style={{ width: 260, height: 230, right: -80, bottom: -120, backgroundColor: violet, borderTopLeftRadius: 120, borderTopRightRadius: 96, borderBottomRightRadius: 110, borderBottomLeftRadius: 130 }} />
        {v.cover && <Fill uri={v.cover} opacity={0.32} />}
        <View style={{ transform: [{ rotate: '-4deg' }] }}>
          <Portrait v={v} size={124} radius={30} bg="#7c5cff" fg="#ffffff" border={{ width: 5, color: '#ffffff' }} style={hardShadow(6, INK)} />
          <View style={{ position: 'absolute', right: -10, bottom: -6, width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: '#ffb020', borderWidth: 3, borderColor: INK }}>
            <Sparkles size={14} color={INK} />
          </View>
        </View>
        <T heading f={v.head(700)} s={34} c={INK} lh={1.06} ls={-0.6} a="center" style={{ marginTop: 24, marginBottom: 10 }}>
          {v.fullName}
        </T>
        <View style={{ backgroundColor: INK, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 6 }}>
          <T f={v.font(600)} s={14} c="#ffffff" a="center">
            {v.designation}
          </T>
        </View>
        {v.show('about') && data.summary && (
          <T f={v.font()} s={16} c={INK} lh={1.6} a="center" style={{ marginTop: 16, maxWidth: 440 }}>
            {data.summary}
          </T>
        )}
        {email && (
          <ActionTap action={email} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 20, paddingHorizontal: 20, paddingVertical: 12, borderRadius: v.radius ?? 14, borderWidth: 2.5, borderColor: INK, backgroundColor: '#ffffff', ...hardShadow(4, INK) }}>
            <Mail size={18} color={INK} />
            <T f={v.font(700)} s={16} c={INK}>
              Work with me
            </T>
          </ActionTap>
        )}
      </View>

      <View style={{ paddingHorizontal: 18 }}>
        {v.video && block('▶', 'Watch my intro', <VideoBlock v={v} color={INK} style={{ borderWidth: 3, borderColor: INK, borderRadius: 18, ...hardShadow(6, INK) }} />)}

        {v.show('social') &&
          data.socialLinks.length > 0 &&
          block(
            '★',
            'Find me everywhere',
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
              {data.socialLinks.map((l, i) => (
                <Tap key={l.platform} href={l.href} meta={{ social: l.platform }} label={l.label} style={{ flexBasis: '46%', flexGrow: 1, minHeight: 118, justifyContent: 'space-between', padding: 16, borderRadius: 20, borderWidth: 2.5, borderColor: INK, backgroundColor: COLORS[i % COLORS.length] }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <BrandIcon platform={l.platform} size={26} color="#ffffff" />
                    <ArrowUpRight size={18} color="#ffffff" />
                  </View>
                  <T f={v.font(700)} s={16} c="#ffffff">
                    {l.label}
                  </T>
                </Tap>
              ))}
            </View>,
          )}

        {v.show('projects') &&
          data.projects.length > 0 &&
          block(
            '●',
            'Latest work',
            <View style={{ gap: 14 }}>
              {data.projects.map((p, i) => (
                <Tap key={i} href={p.href} label={p.title} style={{ backgroundColor: '#ffffff', borderWidth: 2.5, borderColor: INK, borderRadius: 20, overflow: 'hidden' }}>
                  <View style={{ height: 150, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS[(i + 2) % COLORS.length], borderBottomWidth: 2.5, borderBottomColor: INK }}>
                    <T f={v.head(700)} s={54} c="rgba(255,255,255,0.92)" lh={1.1}>
                      {p.title.slice(0, 1)}
                    </T>
                  </View>
                  <View style={{ paddingHorizontal: 16, paddingTop: 14, paddingBottom: 16 }}>
                    <T f={v.font(700)} s={18} c={INK} lh={1.25}>
                      {p.title}
                    </T>
                    {(p.outcome || p.description) && (
                      <T f={v.font()} s={14} c="#403a52" lh={1.5} style={{ marginTop: 4 }}>
                        {p.outcome ?? p.description}
                      </T>
                    )}
                    {p.tech.length > 0 && (
                      <T f={v.font(700)} s={12} c={violet} style={{ marginTop: 10 }}>
                        {p.tech.slice(0, 3).map((t) => `#${t.replace(/\s+/g, '')}`).join('  ')}
                      </T>
                    )}
                  </View>
                </Tap>
              ))}
            </View>,
          )}

        {collabs.length > 0 &&
          block(
            '✦',
            'Collabs & services',
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {collabs.map((c, i) => (
                <View key={i} style={{ borderWidth: 2.5, borderColor: COLORS[i % COLORS.length], backgroundColor: '#ffffff', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 }}>
                  <T f={v.font(600)} s={14} c={INK}>
                    {c}
                  </T>
                </View>
              ))}
            </View>,
          )}

        {v.quickActions.length > 0 && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 34 }}>
            {v.quickActions.map((a) => (
              <ActionTap key={a.key} action={a} style={{ flexBasis: 140, flexGrow: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 50, borderRadius: v.radius ?? 14, backgroundColor: INK }}>
                <ActionIcon kind={a.key} color="#ffffff" />
                <T f={v.font(600)} s={15} c="#ffffff">
                  {a.label}
                </T>
              </ActionTap>
            ))}
          </View>
        )}
      </View>
    </View>
  )
}
