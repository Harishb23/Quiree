import { useImperativeHandle, useRef, type ComponentRef, type ReactNode, type Ref } from 'react'
import { StyleSheet, View, type RefreshControlProps, type ScrollView, type ScrollViewProps, type StyleProp, type ViewStyle } from 'react-native'
import { KeyboardAwareScrollView, KeyboardStickyView } from 'react-native-keyboard-controller'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { CoveredTopContext, ScrollAreaContext } from '@/lib/problems'
import { colors, GUTTER, shadow } from '@/theme'

/** Widest a column of content gets on tablets. */
export const MAX_WIDTH = 720

/** Something pinned over the top of the page, such as a live preview: the page scrolls underneath it. */
export interface PinnedStage {
  node: ReactNode
  /** Its height while the keyboard is closed. */
  height: number
}

/** Scrolling page body that keeps the focused field above the keyboard, with an optional pinned action bar. */
export function FormScroll({
  children,
  footer,
  refreshControl,
  scrollRef,
  onScroll,
  contentStyle,
  bottomInset = true,
  gap = 16,
  stage,
}: {
  children: ReactNode
  footer?: ReactNode
  refreshControl?: React.ReactElement<RefreshControlProps>
  scrollRef?: Ref<ComponentRef<typeof ScrollView>>
  onScroll?: ScrollViewProps['onScroll']
  contentStyle?: StyleProp<ViewStyle>
  /** Adds room for the phone's gesture bar (off inside tabs, where the tab bar already does). */
  bottomInset?: boolean
  gap?: number
  stage?: PinnedStage
}) {
  const insets = useSafeAreaInsets()
  const safeBottom = bottomInset ? insets.bottom : 0
  const area = useRef<ComponentRef<typeof ScrollView>>(null)
  useImperativeHandle(scrollRef, () => area.current!)
  return (
    <ScrollAreaContext.Provider value={area}>
      <View style={styles.flex}>
        <KeyboardAwareScrollView
          ref={area as never}
          onScroll={onScroll}
          style={styles.flex}
          // Leaves the next field, or the button under the last one, in view above the keyboard.
          bottomOffset={120}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={refreshControl}
          contentContainerStyle={[styles.content, { gap, paddingBottom: (footer ? 0 : safeBottom) + 28 }, contentStyle, stage && { paddingTop: stage.height + 16 }]}
        >
          <CoveredTopContext.Provider value={stage?.height ?? 0}>{children}</CoveredTopContext.Provider>
        </KeyboardAwareScrollView>
        {stage?.node}
      </View>
      {footer && (
        <KeyboardStickyView offset={{ closed: 0, opened: safeBottom }}>
          <View style={[styles.footer, { paddingBottom: safeBottom + 12 }]}>
            <View style={styles.footerInner}>{footer}</View>
          </View>
        </KeyboardStickyView>
      )}
    </ScrollAreaContext.Provider>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingHorizontal: GUTTER, paddingTop: 16, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  footer: { backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12, paddingHorizontal: GUTTER, ...shadow.md },
  footerInner: { flexDirection: 'row', gap: 10, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
})
