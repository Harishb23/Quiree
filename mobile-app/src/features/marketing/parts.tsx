import { useState, type ReactNode } from 'react'
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { router } from 'expo-router'
import { FadeInDown, LinearTransition } from 'react-native-reanimated'
import { Button } from '@/components/ui/Button'
import { Card, IconTile } from '@/components/ui/Card'
import { ArrowRight, ChevronDown, ChevronUp, type LucideIcon } from '@/components/ui/icons'
import { MotionView } from '@/components/ui/MotionView'
import { Press } from '@/components/ui/Press'
import { Screen } from '@/components/ui/Screen'
import { Text } from '@/components/ui/Text'
import { useAuth } from '@/context/AuthContext'
import { homeOf } from '@/lib/accounts'
import { colors, gradients, radius, shadow } from '@/theme'

/** Information page with a big title, used by About, Features, Plans, Contact and Legal. */
export function InfoPage({ name, title, intro, children }: { name: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <Screen title={name} back="/" gap={26} contentStyle={{ paddingTop: 24 }}>
      <MotionView entering={FadeInDown.duration(400)} style={{ gap: 10 }}>
        <Text variant="display">{title}</Text>
        {intro ? (
          <Text color={colors.textMuted} size={15.5}>
            {intro}
          </Text>
        ) : null}
      </MotionView>
      {children}
    </Screen>
  )
}

export function Section({ eyebrow, title, text, children, style }: { eyebrow?: string; title: string; text?: string; children?: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ gap: 14 }, style]}>
      <View style={{ gap: 5 }}>
        {eyebrow ? <Text variant="overline">{eyebrow}</Text> : null}
        <Text variant="h1">{title}</Text>
        {text ? <Text variant="small">{text}</Text> : null}
      </View>
      {children}
    </View>
  )
}

export function InfoCard({ icon, title, text, gold }: { icon?: LucideIcon; title: string; text: string; gold?: boolean }) {
  return (
    <Card style={{ flexDirection: 'row', gap: 14 }}>
      {icon && <IconTile icon={icon} gold={gold} />}
      <View style={{ flex: 1, gap: 3 }}>
        <Text variant="h3">{title}</Text>
        <Text variant="small">{text}</Text>
      </View>
    </Card>
  )
}

/** Numbered steps joined by a line. */
export function Steps({ items }: { items: { title: string; description: string }[] }) {
  return (
    <View>
      {items.map((s, i) => (
        <View key={s.title} style={{ flexDirection: 'row', gap: 14 }}>
          <View style={{ alignItems: 'center' }}>
            <LinearGradient colors={gradients.brand} style={styles.number}>
              <Text weight="bold" color={colors.white}>
                {i + 1}
              </Text>
            </LinearGradient>
            {i < items.length - 1 && <View style={styles.rail} />}
          </View>
          <View style={{ flex: 1, gap: 2, paddingTop: 6, paddingBottom: i < items.length - 1 ? 20 : 0 }}>
            <Text variant="h3">{s.title}</Text>
            <Text variant="small">{s.description}</Text>
          </View>
        </View>
      ))}
    </View>
  )
}

/** Questions that open one at a time. */
export function Faq({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(null)
  return (
    <View style={{ gap: 9 }}>
      {items.map((item, i) => {
        const on = open === i
        return (
          <MotionView key={item.q} layout={LinearTransition.duration(180)} style={[styles.faq, on && { borderColor: colors.lavenderStrong }]}>
            <Press onPress={() => setOpen(on ? null : i)} accessibilityState={{ expanded: on }} scaleTo={0.99} style={styles.question}>
              <Text variant="h3" style={{ flex: 1 }}>
                {item.q}
              </Text>
              {on ? <ChevronUp size={19} color={colors.purple} /> : <ChevronDown size={19} color={colors.textMuted} />}
            </Press>
            {on && (
              <Text variant="small" style={{ paddingHorizontal: 15, paddingBottom: 15 }}>
                {item.a}
              </Text>
            )}
          </MotionView>
        )
      })}
    </View>
  )
}

/** Closing call to action; leads signed-in people back to their own area. */
export function CallToAction({ title, text }: { title: string; text: string }) {
  const { user } = useAuth()
  return (
    <LinearGradient colors={gradients.night} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.cta}>
      <Text variant="h1" color={colors.white} align="center">
        {title}
      </Text>
      <Text variant="small" color="#dccff0" align="center">
        {text}
      </Text>
      <Button variant="premium" iconRight={ArrowRight} style={{ marginTop: 8 }} onPress={() => router.push((user ? homeOf(user) : '/register') as never)}>
        {user ? 'Open my dashboard' : 'Create free account'}
      </Button>
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  number: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  rail: { flex: 1, width: 2, backgroundColor: colors.lavenderStrong, marginVertical: 4 },
  faq: { borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white, overflow: 'hidden' },
  question: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 54, paddingHorizontal: 15, paddingVertical: 12 },
  cta: { alignItems: 'center', gap: 7, padding: 26, borderRadius: radius.xl, ...shadow.lg },
})
