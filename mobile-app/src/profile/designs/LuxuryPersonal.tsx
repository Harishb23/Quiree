import { useEffect, type ReactNode } from 'react'
import { useWindowDimensions, View } from 'react-native'
import Animated, { Easing, FadeIn, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated'
import { ChevronDown } from '@/components/ui/icons'
import { MotionView } from '@/components/ui/MotionView'
import { ActionTap, Fill, Portrait, Reveal, T, Tap, VideoBlock } from '../kit'
import { useProfileView, type DesignProps } from '../view'

const IVORY = '#f7f2ea'
const PLUM = '#2a1a22'
const INK = '#2b2320'
const MUTED = '#857868'
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']

function ScrollHint() {
  const calm = useReducedMotion()
  const y = useSharedValue(0)
  useEffect(() => {
    if (!calm) y.set(withRepeat(withTiming(6, { duration: 1100, easing: Easing.inOut(Easing.quad) }), -1, true))
  }, [calm, y])
  const animated = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }))
  return (
    <Animated.View style={[{ position: 'absolute', bottom: 96, alignSelf: 'center' }, animated]}>
      <ChevronDown size={24} color="#fbf6ee" />
    </Animated.View>
  )
}

/** Pro · Luxury Personal: a full-screen cover, refined serif type, ivory and champagne. */
export default function LuxuryPersonal(props: DesignProps) {
  const v = useProfileView(props, 'inter', 'cormorant', ['cormorant'])
  const { data } = v
  const { height } = useWindowDimensions()
  const champagne = v.primary ?? '#b8925a'
  const serif = v.face('cormorant', 500)
  const section = (title: string, body: ReactNode) => (
    <Reveal v={v} style={{ marginTop: 72 }}>
      <View style={{ alignItems: 'center', marginBottom: 28 }}>
        <T heading f={serif} s={34} c={INK} lh={1.15} a="center">
          {title}
        </T>
        <View style={{ width: 48, height: 1, backgroundColor: champagne, marginTop: 14 }} />
      </View>
      {body}
    </Reveal>
  )
  const textLink = { borderBottomWidth: 1, borderBottomColor: champagne, paddingVertical: 8 }
  return (
    <View style={{ flexGrow: 1, backgroundColor: IVORY }}>
      {v.background && <Fill uri={v.background} />}
      <View style={{ height: v.still ? 520 : Math.max(520, height * 0.86), alignItems: 'center', justifyContent: 'center', backgroundColor: PLUM, overflow: 'hidden' }}>
        {v.cover ? <Fill uri={v.cover} /> : <View style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(420px 380px at 30% 20%, #5a3442, rgba(90, 52, 66, 0) 70%), linear-gradient(180deg, #3a2430, #2a1a22)' }} />}
        <View style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(180deg, rgba(20,10,14,0.25), rgba(20,10,14,0.65))' }} />
        <MotionView entering={v.still ? undefined : FadeIn.duration(1500).delay(200)} style={{ alignItems: 'center', paddingHorizontal: 24 }}>
          <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: 'rgba(251,246,238,0.6)', paddingVertical: 10, paddingLeft: 12, paddingRight: 6 }}>
            <T f={serif} s={18} c="#fbf6ee" ls={5.4}>
              {v.initials}
            </T>
          </View>
          <T heading f={v.head(500)} s={54} c="#fbf6ee" lh={0.98} a="center" style={{ marginTop: 26, marginBottom: 16 }}>
            {v.fullName}
          </T>
          <T f={v.font()} s={12.5} c="rgba(251,246,238,0.88)" ls={4} lh={1.6} up a="center">
            {v.designation}
          </T>
        </MotionView>
        {!v.still && <ScrollHint />}
      </View>

      <View style={{ paddingHorizontal: 24, paddingBottom: 64 }}>
        <View style={{ marginTop: -70, gap: 28 }}>
          <Portrait v={v} size={184} height={234} radius={0} bg="#e9dfd0" fg={PLUM} border={{ width: 8, color: IVORY }} font={serif} textSize={54} style={{ alignSelf: 'center', boxShadow: '0 30px 60px -30px rgba(42,26,34,0.6)' }} />
          <View>
            {v.show('about') && data.summary && (
              <T f={serif} s={22} c={INK} lh={1.55}>
                <T f={serif} s={44} c={champagne} lh={0.9}>{data.summary.slice(0, 1)}</T>
                {data.summary.slice(1)}
              </T>
            )}
            {v.company && (
              <T f={v.font()} s={15} c={MUTED} style={{ marginTop: 14, fontStyle: 'italic' }}>
                — {v.company}
              </T>
            )}
          </View>
        </View>

        {v.video && section(`A moment with ${v.firstName}`, <VideoBlock v={v} color={INK} />)}

        {v.show('services') &&
          data.services.length > 0 &&
          section(
            'Offerings',
            data.services.map((sv, i) => (
              <View key={i} style={{ flexDirection: 'row', gap: 12, paddingVertical: 22, borderTopWidth: 1, borderTopColor: '#e4d9c8' }}>
                <T f={serif} s={22} c={champagne} style={{ width: 46 }}>
                  {ROMAN[i] ?? String(i + 1)}
                </T>
                <View style={{ flex: 1, gap: 6 }}>
                  <T f={v.face('cormorant', 600)} s={24} c={INK} lh={1.2}>
                    {sv.name}
                  </T>
                  {sv.description && (
                    <T f={v.font()} s={15} c={MUTED} lh={1.7}>
                      {sv.description}
                    </T>
                  )}
                </View>
              </View>
            )),
          )}

        {v.show('achievements') &&
          data.achievements.length > 0 &&
          section(
            'Milestones',
            <View style={{ gap: 22 }}>
              {data.achievements.map((a, i) => (
                <View key={i} style={{ alignItems: 'center' }}>
                  <T f={v.font()} s={12} c={champagne} ls={2.4} up>
                    {a.dateLabel || (ROMAN[i] ?? '')}
                  </T>
                  <T f={serif} s={20} c={INK} a="center" style={{ marginTop: 8 }}>
                    {a.title}
                  </T>
                </View>
              ))}
            </View>,
          )}

        {v.show('experience') &&
          data.experiences.length > 0 &&
          section(
            'Journey',
            data.experiences.map((w, i) => (
              <View key={i} style={{ alignItems: 'center', paddingVertical: 12 }}>
                <T f={v.font()} s={17} c={INK} a="center">
                  <T f={serif} s={21} c={INK}>{w.title}</T>, {w.company}
                </T>
                {!!w.dateRange && (
                  <T f={v.font()} s={13} c={MUTED} style={{ marginTop: 2 }}>
                    {w.dateRange}
                  </T>
                )}
              </View>
            )),
          )}

        {(v.quickActions.length > 0 || (v.show('social') && data.socialLinks.length > 0)) &&
          section(
            'Correspondence',
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 28, rowGap: 10 }}>
              {v.quickActions.map((a) => (
                <ActionTap key={a.key} action={a} style={textLink}>
                  <T f={v.font()} s={14.5} c={INK} ls={2.4} up>
                    {a.label}
                  </T>
                </ActionTap>
              ))}
              {v.show('social') &&
                data.socialLinks.map((l) => (
                  <Tap key={l.platform} href={l.href} meta={{ social: l.platform }} label={l.label} style={textLink}>
                    <T f={v.font()} s={14.5} c={INK} ls={2.4} up>
                      {l.label}
                    </T>
                  </Tap>
                ))}
            </View>,
          )}
      </View>
    </View>
  )
}
