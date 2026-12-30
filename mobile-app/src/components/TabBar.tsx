import { StyleSheet, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import type { BottomTabBarProps } from 'expo-router/build/react-navigation/bottom-tabs/types'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { haptics } from '@/lib/haptics'
import { colors, gradients, shadow } from '@/theme'
import type { LucideIcon } from './ui/icons'
import { Press } from './ui/Press'
import { Text } from './ui/Text'

/**
 * Bottom tabs in the brand style. `raised` names the tab drawn as a round button in the middle (the QR code, which
 * is what people open the app for). Holding it down shows the code at once, from whichever tab.
 */
export function TabBar({ state, descriptors, emitter, navigateToTab, icons, raised, onHold, badges }: BottomTabBarProps & {
  icons: Record<string, LucideIcon>
  raised?: string
  onHold?: () => void
  /** Small counters, e.g. new enquiries. */
  badges?: Record<string, number | undefined>
}) {
  const insets = useSafeAreaInsets()
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 8) }]} accessibilityRole="tablist">
      <View style={styles.inner}>
        {state.routes.map((route, index) => {
          const focused = state.index === index
          const title = descriptors[route.key]?.options.title ?? route.name
          const Icon = icons[route.name]
          const badge = badges?.[route.name]
          if (!Icon) return null
          const onPress = () => {
            haptics.tap()
            const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true })
            if (!focused && !event.defaultPrevented) navigateToTab(route.key)
          }
          const center = route.name === raised
          const hold = center && onHold
          return (
            <Press key={route.key} onPress={onPress} onLongPress={hold ? () => (haptics.press(), hold()) : undefined} accessibilityHint={hold ? 'Hold down to show the code full screen' : undefined} accessibilityRole="tab" accessibilityLabel={badge ? `${title}, ${badge} new` : title} accessibilityState={{ selected: focused }} scaleTo={0.93} style={styles.tab}>
              {center ? (
                <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.raised, focused && { borderColor: colors.gold }]}>
                  <Icon size={25} color={colors.white} />
                </LinearGradient>
              ) : (
                // Android drops views that draw nothing. When this one came back with a colour, it had lost its round corners.
                <View collapsable={false} style={[styles.icon, focused && { backgroundColor: colors.lavender }]}>
                  <Icon size={21} color={focused ? colors.purple : colors.textMuted} strokeWidth={focused ? 2.3 : 1.9} />
                  {!!badge && (
                    <View style={styles.badge}>
                      <Text allowFontScaling={false} variant="caption" weight="bold" size={10} color={colors.white}>
                        {badge > 99 ? '99+' : badge}
                      </Text>
                    </View>
                  )}
                </View>
              )}
              <Text variant="caption" weight={focused ? 'semibold' : 'medium'} size={11} color={focused ? colors.purple : colors.textMuted} numberOfLines={1} maxFontSizeMultiplier={1.2}>
                {title}
              </Text>
            </Press>
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  bar: { backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 7, ...shadow.md },
  inner: { flexDirection: 'row', alignItems: 'flex-end', width: '100%', maxWidth: 720, alignSelf: 'center', paddingHorizontal: 6 },
  tab: { flex: 1, alignItems: 'center', gap: 3 },
  icon: { width: 54, height: 31, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  raised: { width: 58, height: 58, borderRadius: 29, marginTop: -32, borderWidth: 4, borderColor: colors.white, alignItems: 'center', justifyContent: 'center', ...shadow.md },
  badge: { position: 'absolute', right: 6, top: -4, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4, backgroundColor: colors.danger, alignItems: 'center', justifyContent: 'center' },
})
