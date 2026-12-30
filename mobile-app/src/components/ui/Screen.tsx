import { useState, type ComponentRef, type ReactNode, type Ref } from 'react'
import { RefreshControl, StyleSheet, View, type ScrollView, type StyleProp, type ViewStyle } from 'react-native'
import { router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { OfflineStrip } from '@/components/OfflineStrip'
import { colors, GUTTER } from '@/theme'
import { IconButton } from './Button'
import { FormScroll, MAX_WIDTH, type PinnedStage } from './FormScroll'
import { ArrowLeft } from './icons'
import { Text } from './Text'

/** Goes back, or to `fallback` when the screen was opened directly from a link. */
export function goBack(fallback: string) {
  if (router.canGoBack()) router.back()
  else router.replace(fallback as never)
}

interface ScreenProps {
  children: ReactNode
  title?: string
  subtitle?: string
  /** Where the back arrow leads when there is no history; leave out on tab pages. */
  back?: string
  actions?: ReactNode
  /** Replaces the title area. */
  header?: ReactNode
  /** Stays under the title while the page scrolls (tabs, search). */
  toolbar?: ReactNode
  footer?: ReactNode
  onRefresh?: () => Promise<unknown> | void
  scrollRef?: Ref<ComponentRef<typeof ScrollView>>
  /** Set false for screens that manage their own scrolling. */
  scroll?: boolean
  /** Inside tabs the tab bar already keeps clear of the gesture bar. */
  inTabs?: boolean
  contentStyle?: StyleProp<ViewStyle>
  gap?: number
  /** Stays above the page while it scrolls, e.g. a live preview over a form. */
  stage?: PinnedStage
}

/** Page shell: safe areas, brand header, scrolling, pull-to-refresh and a pinned action bar. */
export function Screen({ children, title, subtitle, back, actions, header, toolbar, footer, onRefresh, scrollRef, scroll = true, inTabs = false, contentStyle, gap, stage }: ScreenProps) {
  const insets = useSafeAreaInsets()
  const [refreshing, setRefreshing] = useState(false)

  async function refresh() {
    setRefreshing(true)
    try {
      await onRefresh?.()
    } finally {
      setRefreshing(false)
    }
  }

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 6 }]}>
        <View style={styles.headerInner}>
          {back != null && <IconButton icon={ArrowLeft} label="Back" tone="soft" size={40} onPress={() => goBack(back)} />}
          {header ?? (
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text variant={back != null ? 'h2' : 'h1'} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
                {title}
              </Text>
              {subtitle ? (
                <Text variant="caption" numberOfLines={1}>
                  {subtitle}
                </Text>
              ) : null}
            </View>
          )}
          {actions}
        </View>
        {toolbar ? <View style={styles.toolbar}>{toolbar}</View> : null}
      </View>
      <OfflineStrip />
      {scroll ? (
        <FormScroll
          footer={footer}
          scrollRef={scrollRef}
          bottomInset={!inTabs}
          contentStyle={contentStyle}
          gap={gap}
          stage={stage}
          refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={() => void refresh()} tintColor={colors.purple} colors={[colors.purple]} /> : undefined}
        >
          {children}
        </FormScroll>
      ) : (
        <View style={{ flex: 1 }}>{children}</View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  header: { backgroundColor: colors.white, paddingHorizontal: GUTTER, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  toolbar: { paddingTop: 10, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  headerInner: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 46, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
})
