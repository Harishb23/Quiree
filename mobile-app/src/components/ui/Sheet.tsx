import { useContext, useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react'
import { Keyboard, PanResponder, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native'
import Animated, { Easing, runOnJS, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated'
import { KeyboardAvoidingView } from 'react-native-keyboard-controller'
import { usePathname } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { BusinessContext } from '@/context/BusinessContext'
import { ScrollAreaContext } from '@/lib/problems'
import { colors, GUTTER, radius, shadow } from '@/theme'
import { IconButton } from './Button'
import { FormScroll } from './FormScroll'
import { X } from './icons'
import { Portal, useBackButton, useCover } from './Portal'
import { Text } from './Text'

export interface SheetProps {
  open: boolean
  onClose: () => void
  title?: string
  subtitle?: string
  children: ReactNode
  /** Buttons pinned at the bottom. */
  footer?: ReactNode
  /** auto: as tall as its content. full: a whole page, for longer forms and previews. */
  size?: 'auto' | 'full'
  /** Off while something is being saved, so it can't be closed by accident. */
  dismissable?: boolean
  /** Removes the side padding (previews, images). */
  flush?: boolean
  /** Closes when another page comes to the front: for questions, which make no sense without the page that asked. */
  passing?: boolean
}

/** Panel that slides up from the bottom. Close it with the ✕, the backdrop, a downward swipe or the back button. */
export function Sheet(props: SheetProps) {
  const { open } = props
  const [mounted, setMounted] = useState(open)
  if (open && !mounted) setMounted(true)
  // Sheets are drawn at the top of the app, outside the screen that opened them, so hand its business over.
  const business = useContext(BusinessContext)
  if (!mounted) return null
  return (
    <Portal>
      <BusinessContext.Provider value={business}>
        <SheetView {...props} onExited={() => setMounted(false)} />
        {props.passing && open && <OnNewPage run={props.onClose} />}
      </BusinessContext.Provider>
    </Portal>
  )
}

/** A link from another app can bring a different page to the front at any moment. */
function OnNewPage({ run }: { run: () => void }) {
  const page = usePathname()
  const at = useRef(page)
  useEffect(() => {
    if (at.current === page) return
    at.current = page
    run()
  }, [page, run])
  return null
}

function SheetView({ open, onClose, onExited, title, subtitle, children, footer, size = 'auto', dismissable = true, flush = false }: SheetProps & { onExited: () => void }) {
  const insets = useSafeAreaInsets()
  const { height } = useWindowDimensions()
  const calm = useReducedMotion()
  const progress = useSharedValue(0)
  const drag = useSharedValue(0)
  const area = useRef<ComponentRef<typeof ScrollView>>(null)
  const [frozen, setFrozen] = useState<{ children: ReactNode; footer: ReactNode; title?: string; subtitle?: string }>({ children, footer, title, subtitle })
  // The opener often clears its data the moment it closes; keep showing the last content while sliding away.
  if (open && (frozen.children !== children || frozen.footer !== footer || frozen.title !== title || frozen.subtitle !== subtitle))
    setFrozen({ children, footer, title, subtitle })
  const shown = open ? { children, footer, title, subtitle } : frozen

  useEffect(() => {
    Keyboard.dismiss()
    progress.set(
      withTiming(open ? 1 : 0, { duration: calm ? 0 : open ? 280 : 200, easing: Easing.out(Easing.cubic) }, (done) => {
        if (done && !open) runOnJS(onExited)()
      }),
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const latest = useRef({ onClose, dismissable })
  useEffect(() => {
    latest.current = { onClose, dismissable }
  })

  const cover = useCover()
  useBackButton(() => {
    if (dismissable) onClose()
  }, open)

  // eslint-disable-next-line react-hooks/refs -- the handlers read it when a swipe ends, never while rendering
  const [pan] = useState(() =>
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => g.dy > 6 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderMove: (_, g) => {
        drag.set(Math.max(0, g.dy))
      },
      onPanResponderRelease: (_, g) => {
        if (latest.current.dismissable && (g.dy > 110 || g.vy > 0.9)) latest.current.onClose()
        else drag.set(withTiming(0, { duration: 180 }))
      },
      onPanResponderTerminate: () => {
        drag.set(withTiming(0, { duration: 180 }))
      },
    }),
  )

  const backdrop = useAnimatedStyle(() => ({ opacity: progress.value }))
  const panel = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - progress.value) * height + drag.value }] }))
  const full = size === 'full'

  const header = (
    <View {...pan.panHandlers} style={[styles.header, full && { paddingTop: 10 }]}>
      <View style={styles.handle} />
      <View style={styles.titleRow}>
        <View style={{ flex: 1 }}>
          {shown.title ? <Text variant="h2">{shown.title}</Text> : null}
          {shown.subtitle ? <Text variant="small">{shown.subtitle}</Text> : null}
        </View>
        {dismissable && <IconButton icon={X} label="Close" tone="soft" size={36} iconSize={18} onPress={onClose} />}
      </View>
    </View>
  )

  return (
    <View style={cover} accessibilityViewIsModal aria-modal pointerEvents={open ? 'auto' : 'none'}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay }, backdrop]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => dismissable && onClose()} accessibilityLabel="Close" accessibilityRole="button" />
      </Animated.View>
      {full ? (
        <View style={[StyleSheet.absoluteFill, { top: insets.top + 12 }]} pointerEvents="box-none">
          <Animated.View style={[styles.panel, { flex: 1 }, panel]}>
            {header}
            <FormScroll footer={shown.footer} contentStyle={flush ? styles.flush : { paddingTop: 4 }}>
              {shown.children}
            </FormScroll>
          </Animated.View>
        </View>
      ) : (
        <KeyboardAvoidingView behavior="padding" style={styles.bottom} pointerEvents="box-none">
          <Animated.View style={[styles.panel, { maxHeight: height - insets.top - 40 }, panel]}>
            {header}
            <ScrollView
              ref={area}
              style={{ flexGrow: 0 }}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={[flush ? styles.flush : { paddingHorizontal: GUTTER, gap: 14 }, { paddingBottom: shown.footer ? 16 : insets.bottom + 20 }]}
            >
              <ScrollAreaContext.Provider value={area}>{shown.children}</ScrollAreaContext.Provider>
            </ScrollView>
            {shown.footer ? <View style={[styles.footer, { paddingBottom: insets.bottom + 14 }]}>{shown.footer}</View> : null}
          </Animated.View>
        </KeyboardAvoidingView>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  bottom: { flex: 1, justifyContent: 'flex-end' },
  panel: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    overflow: 'hidden',
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    ...shadow.lg,
  },
  header: { paddingHorizontal: GUTTER, paddingTop: 10, paddingBottom: 12 },
  handle: { width: 40, height: 4, borderRadius: 4, backgroundColor: colors.borderStrong, alignSelf: 'center', marginBottom: 10 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 36 },
  footer: { flexDirection: 'row', gap: 10, paddingHorizontal: GUTTER, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.border },
  flush: { paddingHorizontal: 0, paddingTop: 0, gap: 0 },
})
