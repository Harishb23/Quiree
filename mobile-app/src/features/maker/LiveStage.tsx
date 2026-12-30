import { useDeferredValue, useEffect, useState, type ReactNode } from 'react'
import { StyleSheet, useWindowDimensions, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { GestureDetector, useExclusiveGestures, usePanGesture, useTapGesture } from 'react-native-gesture-handler'
import { useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller'
import Animated, {
  clamp,
  Easing,
  FadeIn,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withDecay,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { IconButton } from '@/components/ui/Button'
import { ChevronLeft, ChevronRight, Maximize2 } from '@/components/ui/icons'
import { MotionView } from '@/components/ui/MotionView'
import { StillContext } from '@/components/ui/Press'
import { Text } from '@/components/ui/Text'
import { haptics } from '@/lib/haptics'
import type { BarTheme } from '@/profile/registry'
import { colors, radius, shadow } from '@/theme'
import { nearestTurn, wrap } from './turns'

/** Width a page is laid out in, the same as in the other small pictures of a design. */
const PAGE = 390
const GLASS_W = 216
const GLASS_H = 448
const BEZEL = 6
const PHONE_W = GLASS_W + BEZEL * 2
const PHONE_H = GLASS_H + BEZEL * 2
const SCALE = (GLASS_W + 1) / PAGE
const TOP = 14
/** Distance between two phones standing side by side. */
const STEP = PHONE_W + 26
const SPRING = { damping: 19, stiffness: 170, mass: 0.8 } as const
const TINTS = ['rgba(237, 227, 250, 0)', 'rgba(227, 213, 245, 0.95)'] as const

export interface StagePage {
  key: string
  name: string
  /** Colours of the page and of the buttons at its foot. */
  bar: BarTheme
  /** Those buttons, unless it is a personal card. The `main` one is wider. */
  buttons?: StageButton[]
}

export interface StageButton {
  label: string
  main?: boolean
}

const CARD_BUTTONS: StageButton[] = [{ label: 'Save Contact', main: true }, { label: 'Share' }]

export type StageSize = 'normal' | 'big' | 'hidden'

/** Room the preview takes on this phone while the keyboard is closed. */
export function useStageHeight(size: StageSize): number {
  const { height } = useWindowDimensions()
  const insets = useSafeAreaInsets()
  if (size === 'hidden') return 0
  if (size === 'normal') return Math.round(Math.min(264, Math.max(188, height * 0.3)))
  return Math.round(Math.min(PHONE_H + TOP, Math.max(220, height - insets.top - insets.bottom - 440)))
}

/**
 * A phone showing the finished page while it is being made. It stays above the form and gets smaller while typing.
 * Swipe sideways for the next design, up and down to look further along the page, tap for full size.
 */
export function LiveStage({ pages, value, onChange, render, height, onOpen, tag, hint = false }: {
  pages: StagePage[]
  value: string
  /** Leave out when there is only one design to show. */
  onChange?: (key: string) => void
  /** Draws a page. The ones at the sides aren't `complete`: only their top is ever seen. */
  render: (key: string, complete: boolean) => ReactNode
  /** From `useStageHeight`. */
  height: number
  onOpen: () => void
  /** Sits at the foot of the preview, e.g. the name of the design. */
  tag?: ReactNode
  /** Moves the phones a little once, to show that they can be swiped. */
  hint?: boolean
}) {
  const calm = useReducedMotion()
  const { width, height: windowHeight } = useWindowDimensions()
  const count = pages.length
  const many = count > 1 && !!onChange
  const index = Math.max(0, pages.findIndex((p) => p.key === value))

  // The row of phones has no end, so turns are counted on: 7 designs further is the same design again.
  const [near, setNear] = useState(index)
  const position = useSharedValue(index)
  const nearest = useSharedValue(index)
  const offset = useSharedValue(0)
  const lowest = useSharedValue(0)
  const pageHeight = useSharedValue(0)
  const sideways = useSharedValue(false)
  const start = useSharedValue({ position: 0, offset: 0 })
  const touched = useSharedValue(false)

  // Too little room for both the preview and a field on small phones: there it makes way for the keyboard.
  const small = windowHeight >= 700 ? 118 : 0
  const { progress: keyboard } = useReanimatedKeyboardAnimation()
  const full = useSharedValue(height)
  useEffect(() => {
    full.set(calm ? height : withTiming(height, { duration: 340, easing: Easing.out(Easing.cubic) }))
  }, [height, calm, full])
  const h = useDerivedValue(() => full.get() + (Math.min(small, full.get()) - full.get()) * keyboard.get())
  const zoom = useDerivedValue(() => interpolate(h.get(), [100, 236, 330, PHONE_H + TOP], [0.52, 0.72, 0.86, 1], 'clamp'))

  // Another design was chosen outside the preview.
  const [seen, setSeen] = useState(index)
  if (seen !== index) {
    setSeen(index)
    setNear(nearestTurn(near, index, count))
  }
  useEffect(() => {
    if (nearest.get() === near) return
    const away = near - position.get()
    // From far away it comes in from the side instead of rushing past everything in between.
    if (Math.abs(away) > 2) position.set(near - Math.sign(away) * 1.3)
    nearest.set(near)
    position.set(calm ? near : withSpring(near, SPRING))
    offset.set(withTiming(0, { duration: 200 }))
  }, [near, calm, nearest, position, offset])

  function settle(turn: number) {
    setNear(turn)
    const next = pages[wrap(turn, count)]
    if (!next || next.key === value) return
    haptics.tap()
    setSeen(wrap(turn, count))
    onChange?.(next.key)
  }

  function turn(by: number) {
    touched.set(true)
    settle(near + by)
  }

  const pan = usePanGesture({
    minDistance: 8,
    onActivate: (e) => {
      'worklet'
      touched.set(true)
      sideways.set(many && Math.abs(e.translationX) >= Math.abs(e.translationY))
      start.set({ position: position.get(), offset: offset.get() })
      // What can be seen of the glass, in its own size.
      const visible = Math.min(GLASS_H, (h.get() - TOP) / zoom.get() - BEZEL)
      lowest.set(Math.min(0, visible - pageHeight.get() * SCALE))
    },
    onUpdate: (e) => {
      'worklet'
      if (sideways.get()) {
        position.set(start.get().position - e.translationX / (STEP * zoom.get()))
        const now = Math.round(position.get())
        if (now !== nearest.get()) {
          nearest.set(now)
          runOnJS(setNear)(now)
        }
        return
      }
      const to = start.get().offset + e.translationY / zoom.get()
      const inside = clamp(to, lowest.get(), 0)
      offset.set(inside + (to - inside) * 0.3)
    },
    onDeactivate: (e) => {
      'worklet'
      if (sideways.get()) {
        const pace = e.velocityX / (STEP * zoom.get())
        const from = Math.round(start.get().position)
        const to = clamp(Math.round(position.get() - pace * 0.16), from - 3, from + 3)
        nearest.set(to)
        position.set(withSpring(to, { ...SPRING, velocity: -pace }))
        runOnJS(settle)(to)
        return
      }
      const inside = clamp(offset.get(), lowest.get(), 0)
      offset.set(inside === offset.get() ? withDecay({ velocity: e.velocityY / zoom.get(), clamp: [lowest.get(), 0] }) : withSpring(inside, SPRING))
    },
  })
  const tap = useTapGesture({
    onDeactivate: () => {
      'worklet'
      runOnJS(onOpen)()
    },
  })
  const touch = useExclusiveGestures(pan, tap)

  // The phones rise into view, first the one in the middle; its neighbours are drawn once it stands still.
  const [settled, setSettled] = useState(false)
  const rise = useSharedValue(calm ? 1 : 0)
  useEffect(() => {
    if (!calm) rise.set(withDelay(60, withSpring(1, { damping: 17, stiffness: 120 })))
    const timer = setTimeout(() => setSettled(true), 380)
    return () => clearTimeout(timer)
  }, [calm, rise])
  useEffect(() => {
    if (!hint || !many || calm) return
    const timer = setTimeout(() => {
      if (touched.get()) return
      const at = nearest.get()
      position.set(withSequence(withTiming(at + 0.2, { duration: 420, easing: Easing.inOut(Easing.quad) }), withSpring(at, SPRING)))
    }, 1300)
    return () => clearTimeout(timer)
  }, [hint, many, calm, touched, nearest, position])

  const drawn = useDeferredValue(near)
  const turns = many ? [near - 1, near, near + 1] : [near]
  const name = pages[index]?.name ?? ''

  const box = useAnimatedStyle(() => ({ height: h.get() }))
  const extras = useAnimatedStyle(() => ({ opacity: 1 - keyboard.get() }))

  return (
    <Animated.View style={[styles.stage, box]}>
      <GestureDetector gesture={touch}>
        <View
          style={StyleSheet.absoluteFill}
          accessible
          accessibilityRole={many ? 'adjustable' : 'button'}
          accessibilityLabel={many ? `Live preview. Design: ${name}` : 'Live preview'}
          accessibilityHint="Opens at full size"
          accessibilityActions={[{ name: 'activate' }, ...(many ? [{ name: 'increment' }, { name: 'decrement' }] : [])]}
          onAccessibilityAction={({ nativeEvent: { actionName } }) => {
            if (actionName === 'activate') onOpen()
            if (actionName === 'increment') turn(1)
            if (actionName === 'decrement') turn(-1)
          }}
        >
          {turns.map((t) => {
            const page = pages[wrap(t, count)]!
            const middle = t === near
            return (
              <Phone key={t} turn={t} left={(width - PHONE_W) / 2} position={position} zoom={zoom} rise={rise} front={middle}>
                <Glass page={page} offset={middle ? offset : undefined} onHeight={middle ? (value) => pageHeight.set(value) : undefined}>
                  {(middle || (settled && Math.abs(t - drawn) <= 1)) && render(page.key, middle)}
                </Glass>
              </Phone>
            )
          })}
        </View>
      </GestureDetector>

      <LinearGradient colors={TINTS} style={styles.foot} pointerEvents="none" />
      <Animated.View style={[StyleSheet.absoluteFill, extras]} pointerEvents="box-none">
        <View style={styles.live} pointerEvents="none">
          <LiveDot />
          <Text variant="caption" weight="semibold" size={11} color={colors.royal} maxFontSizeMultiplier={1.1}>
            Live
          </Text>
        </View>
        <IconButton icon={Maximize2} label="Open the preview at full size" size={36} iconSize={16} onPress={onOpen} style={[styles.button, { right: 10, top: 10 }]} />
        {many && (
          <>
            <IconButton icon={ChevronLeft} label="Previous design" size={36} onPress={() => turn(-1)} style={[styles.button, styles.turn, { left: 10 }]} />
            <IconButton icon={ChevronRight} label="Next design" size={36} onPress={() => turn(1)} style={[styles.button, styles.turn, { right: 10 }]} />
          </>
        )}
        {tag ? (
          <MotionView entering={FadeIn.delay(300).duration(300)} style={styles.tag} pointerEvents="box-none">
            {tag}
          </MotionView>
        ) : null}
      </Animated.View>
    </Animated.View>
  )
}

/** One phone of the row: full size in the middle, smaller and paler at the sides. */
function Phone({ turn, left, position, zoom, rise, front, children }: { turn: number; left: number; position: SharedValue<number>; zoom: SharedValue<number>; rise: SharedValue<number>; front: boolean; children: ReactNode }) {
  const place = useAnimatedStyle(() => {
    const away = turn - position.get()
    const side = Math.min(1, Math.abs(away))
    return {
      opacity: rise.get() * (1 - 0.45 * side),
      transform: [{ translateX: away * STEP * zoom.get() }, { translateY: (1 - rise.get()) * 70 + side * 12 }, { scale: zoom.get() * (1 - 0.1 * side) }],
    }
  })
  return <Animated.View style={[styles.phone, { left, zIndex: front ? 2 : 1 }, place]}>{children}</Animated.View>
}

/** The page behind the glass, small and out of reach for fingers and screen readers. */
function Glass({ page, offset, onHeight, children }: { page: StagePage; offset?: SharedValue<number>; onHeight?: (height: number) => void; children: ReactNode }) {
  const { bar, buttons = CARD_BUTTONS } = page
  const moved = useAnimatedStyle(() => ({ transform: [{ translateY: (offset?.get() ?? 0) / SCALE }] }))
  return (
    <View style={[styles.glass, { backgroundColor: bar.page }]} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden>
      <View style={styles.page}>
        <StillContext.Provider value>
          <Animated.View style={moved}>
            <View style={{ minHeight: GLASS_H / SCALE - BAR_ROOM }} onLayout={(e) => onHeight?.(e.nativeEvent.layout.height + BAR_ROOM)}>{children}</View>
          </Animated.View>
          <View style={[styles.actions, { backgroundColor: bar.bg, borderTopColor: bar.border }]}>
            {buttons.map(({ label, main }) => (
              <View key={label} style={[styles.action, main ? { flex: 1.5, backgroundColor: bar.accent } : { flex: 1, backgroundColor: bar.buttonBg, borderWidth: 1, borderColor: bar.border }]}>
                <Text weight="bold" color={main ? bar.onAccent : bar.buttonText} allowFontScaling={false}>
                  {label}
                </Text>
              </View>
            ))}
          </View>
        </StillContext.Provider>
      </View>
    </View>
  )
}

/** Softly blinking dot: what you type shows up here right away. */
function LiveDot() {
  const calm = useReducedMotion()
  const glow = useSharedValue(1)
  useEffect(() => {
    if (!calm) glow.set(withRepeat(withTiming(0.35, { duration: 900, easing: Easing.inOut(Easing.quad) }), -1, true))
  }, [calm, glow])
  const style = useAnimatedStyle(() => ({ opacity: glow.get() }))
  return <Animated.View style={[styles.dot, style]} />
}

const BAR_ROOM = 72

const styles = StyleSheet.create({
  stage: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    overflow: 'hidden',
    backgroundColor: colors.lavender,
    backgroundImage: `radial-gradient(circle at 22% 8%, ${colors.white} 0%, rgba(255,255,255,0) 52%), linear-gradient(165deg, ${colors.lavender}, #ddcbf3)`,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderStrong,
  },
  phone: { position: 'absolute', top: TOP, width: PHONE_W, height: PHONE_H, padding: BEZEL, borderRadius: 34, backgroundColor: '#241533', transformOrigin: 'top center', ...shadow.lg },
  glass: { flex: 1, borderRadius: 28, overflow: 'hidden' },
  page: { position: 'absolute', left: -0.5, top: -0.5, width: PAGE, height: (GLASS_H + 1) / SCALE, overflow: 'hidden', transform: [{ scale: SCALE }], transformOrigin: 'top left' },
  actions: { position: 'absolute', left: 0, right: 0, bottom: 0, height: BAR_ROOM, flexDirection: 'row', gap: 10, padding: 11, borderTopWidth: 1 },
  action: { borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  foot: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 34 },
  live: { position: 'absolute', left: 12, top: 15, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, height: 26, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.92)' },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.success },
  button: { position: 'absolute', backgroundColor: 'rgba(255,255,255,0.94)', borderRadius: radius.pill, ...shadow.sm },
  turn: { top: '50%', marginTop: -18 },
  tag: { position: 'absolute', left: 0, right: 0, bottom: 12, alignItems: 'center' },
})
