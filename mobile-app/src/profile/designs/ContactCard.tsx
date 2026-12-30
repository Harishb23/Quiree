import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { Easing, interpolate, useAnimatedStyle, useDerivedValue, useReducedMotion, withTiming } from 'react-native-reanimated'
import { RotateCw } from '@/components/ui/icons'
import { Press } from '@/components/ui/Press'
import { ActionIcon, ActionTap, Fill, Portrait, QrMark, Socials, T } from '../kit'
import { useProfileView, type DesignProps, type QuickActionKey } from '../view'

const NAVY = '#1f2a44'
const INK = '#18202f'

/** Free · Personal Contact Card: a real business card that flips to its contact details and QR code. */
export default function ContactCard(props: DesignProps) {
  const v = useProfileView(props, 'jakarta')
  const calm = useReducedMotion()
  const [flipped, setFlipped] = useState(false)
  const turn = useDerivedValue(() => withTiming(flipped ? 1 : 0, { duration: calm ? 0 : 700, easing: Easing.bezier(0.22, 1, 0.36, 1) }), [flipped, calm])
  // Each side is hidden past the half-way point: Android ignores backface visibility on nested views.
  const front = useAnimatedStyle(() => ({ opacity: turn.value < 0.5 ? 1 : 0, transform: [{ perspective: 1200 }, { rotateY: `${interpolate(turn.value, [0, 1], [0, 180])}deg` }] }))
  const back = useAnimatedStyle(() => ({ opacity: turn.value < 0.5 ? 0 : 1, transform: [{ perspective: 1200 }, { rotateY: `${interpolate(turn.value, [0, 1], [180, 360])}deg` }] }))
  const c = v.mode.contact
  const detail = (key: QuickActionKey) =>
    (key === 'call' || key === 'whatsapp' ? c.phone : key === 'email' ? c.email : key === 'map' ? c.location : c.website?.replace(/^https?:\/\//, '')) ?? ''

  return (
    <View style={{ flexGrow: 1, backgroundColor: '#eef6fb', paddingHorizontal: 16, paddingTop: 28, paddingBottom: 40 }}>
      {v.background && <Fill uri={v.background} />}
      <View style={{ width: '100%', maxWidth: 440, alignSelf: 'center' }}>
        <Press onPress={() => setFlipped((f) => !f)} accessibilityLabel={flipped ? 'Show the front of the card' : 'Show the back of the card'} scaleTo={0.985} style={{ aspectRatio: 1.75 }}>
          <Animated.View style={[styles.side, { backgroundColor: '#ffffff', justifyContent: 'space-between' }, front]} accessibilityElementsHidden={flipped}>
            <View style={{ position: 'absolute', right: -60, top: -70, width: 180, height: 180, borderRadius: 90, backgroundColor: v.primary ?? NAVY, overflow: 'hidden' }}>
              <View style={{ position: 'absolute', left: -26, top: 58, width: 130, height: 130, borderRadius: 65, backgroundColor: v.secondary ?? '#1fb6ff' }} />
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <Portrait v={v} size={56} radius={14} bg="#e7f4fc" fg={NAVY} />
              <T f={v.font(800)} s={15} c="#ffffff" ls={1.2} style={{ marginTop: 6, marginRight: 4 }}>
                {v.initials}
              </T>
            </View>
            <View>
              <T heading f={v.head(800)} s={22} c={INK} lh={1.16} n={2}>
                {v.fullName}
              </T>
              <T f={v.font(600)} s={14} c={v.secondary ?? '#0e8ccc'} style={{ marginTop: 4 }} n={1}>
                {v.designation}
              </T>
              {v.company && (
                <T f={v.font()} s={13} c="#5b6576" style={{ marginTop: 2 }} n={1}>
                  {v.company}
                </T>
              )}
            </View>
          </Animated.View>
          <Animated.View style={[styles.side, { backgroundColor: v.primary ?? NAVY, flexDirection: 'row', alignItems: 'center', gap: 14 }, back]} accessibilityElementsHidden={!flipped}>
            <View style={{ flex: 1, gap: 6 }}>
              {[c.phone, c.email, c.location].map((line) =>
                line ? (
                  <T key={line} f={v.font()} s={13} c="#ffffff">
                    {line}
                  </T>
                ) : null,
              )}
              {v.data.profileUrlLabel && (
                <T f={v.font(600)} s={12.5} c="#8ed8ff" n={2}>
                  {v.data.profileUrlLabel}
                </T>
              )}
            </View>
            {v.show('qr') && (
              <View style={{ backgroundColor: '#ffffff', borderRadius: 10, padding: 6 }}>
                <QrMark value={v.permanentUrl} size={86} color={NAVY} />
              </View>
            )}
          </Animated.View>
        </Press>
        {!v.still && (
          <Press onPress={() => setFlipped((f) => !f)} style={{ alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 999, backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#d5e6f1' }}>
            <RotateCw size={15} color={NAVY} />
            <T f={v.font(600)} s={14} c={NAVY}>
              {flipped ? 'Front view' : 'Back view'}
            </T>
          </Press>
        )}

        {v.show('about') && v.data.summary && (
          <T f={v.font()} s={15} c="#445063" lh={1.6} a="center" style={{ marginTop: 22 }}>
            {v.data.summary}
          </T>
        )}

        <View style={{ gap: 10, marginTop: 22 }}>
          {v.quickActions.map((a) => (
            <ActionTap key={a.key} action={a} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 14, paddingVertical: 12, backgroundColor: '#ffffff', borderRadius: v.radius ?? 14, boxShadow: '0 1px 3px rgba(31,42,68,0.08)' }}>
              <View style={{ width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#e7f4fc' }}>
                <ActionIcon kind={a.key} color="#0e8ccc" />
              </View>
              <View style={{ flex: 1 }}>
                <T f={v.font(700)} s={15} c={INK}>
                  {a.label}
                </T>
                <T f={v.font()} s={13} c="#6a7486">
                  {detail(a.key)}
                </T>
              </View>
            </ActionTap>
          ))}
        </View>
        <Socials v={v} color={NAVY} style={{ justifyContent: 'center', marginTop: 18 }} item={{ width: 42, height: 42, borderRadius: 21, backgroundColor: '#ffffff' }} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  side: { ...StyleSheet.absoluteFill, borderRadius: 18, overflow: 'hidden', paddingHorizontal: 22, paddingVertical: 20, boxShadow: '0 24px 50px -24px rgba(31,42,68,0.55), 0 2px 6px rgba(31,42,68,0.1)' },
})
