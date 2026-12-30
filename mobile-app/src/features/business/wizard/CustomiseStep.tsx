import { StyleSheet, View } from 'react-native'
import { router } from 'expo-router'
import { Button, IconButton } from '@/components/ui/Button'
import { Segmented, Toggle } from '@/components/ui/Controls'
import { Alert } from '@/components/ui/Feedback'
import { ArrowDown, ArrowUp, CircleCheck, Grid2x2, List } from '@/components/ui/icons'
import { ColorField } from '@/components/ui/Pickers'
import { Press } from '@/components/ui/Press'
import { Text } from '@/components/ui/Text'
import { SECTIONS, THEMES } from '@/lib/business'
import { sectionRows } from '@/lib/forms/businessForm'
import { haptics } from '@/lib/haptics'
import { colors, fonts, radius } from '@/theme'
import type { BusinessTheme, SectionKey } from '@/types/business'
import { Problem, Section, type StepProps } from './parts'

const SWATCHES = ['#6B3FA0', '#452269', '#D4A94F', '#1F7A5C', '#0F766E', '#1D4ED8', '#BE185D', '#C2410C', '#30243D']

/** Tiny drawing of a theme in the chosen colour. */
function ThemeSketch({ theme, color }: { theme: BusinessTheme; color: string }) {
  const bold = theme === 'bold'
  return (
    <View style={[styles.sketch, theme === 'elegant' && { backgroundColor: '#fbf8f3' }]}>
      <View style={{ height: theme === 'minimal' ? 4 : bold ? 24 : 15, backgroundColor: color }} />
      <View style={{ padding: 7, gap: 4 }}>
        <Text allowFontScaling={false} size={11} color={colors.text} style={{ fontFamily: theme === 'elegant' ? fonts.serifMedium : fonts.bold, lineHeight: 14 }}>
          Aa
        </Text>
        <View style={{ height: 3, width: '80%', borderRadius: 2, backgroundColor: colors.borderStrong }} />
        <View style={{ height: 9, width: '58%', borderRadius: theme === 'minimal' ? 2 : 5, backgroundColor: theme === 'minimal' ? colors.white : color, borderWidth: theme === 'minimal' ? 1 : 0, borderColor: color }} />
      </View>
    </View>
  )
}

export function CustomiseStep({ form, set, errors, business }: StepProps) {
  const rows = sectionRows(form.featuredSections)
  const shown = form.featuredSections.filter((k) => SECTIONS.some((s) => s.key === k))
  function toggle(key: SectionKey, on: boolean) {
    set({ featuredSections: on ? [...shown, key] : shown.filter((k) => k !== key) })
  }
  function move(key: SectionKey, by: -1 | 1) {
    const from = shown.indexOf(key)
    const next = [...shown]
    next.splice(from + by, 0, ...next.splice(from, 1))
    haptics.tap()
    set({ featuredSections: next })
  }
  return (
    <>
      {!!business?.templateKey && (
        <Alert
          tone="info"
          action={
            <Button size="sm" variant="secondary" onPress={() => router.push('/manage/templates' as never)}>
              See all designs
            </Button>
          }
        >
          Your page has a design with colours of its own. The theme and the brand colour below only count without one; the sections count for both.
        </Alert>
      )}
      <Section title="Theme">
        <View style={{ gap: 10 }} accessibilityRole="radiogroup">
          {THEMES.map((t) => {
            const on = form.theme === t.value
            return (
              <Press key={t.value} onPress={() => set({ theme: t.value })} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={`${t.label}. ${t.description}`} scaleTo={0.985} style={[styles.theme, on && styles.themeOn]}>
                <ThemeSketch theme={t.value} color={/^#[0-9a-f]{6}$/i.test(form.brandColor) ? form.brandColor : colors.purple} />
                <View style={{ flex: 1 }}>
                  <Text variant="label" size={15}>
                    {t.label}
                  </Text>
                  <Text variant="caption">{t.description}</Text>
                </View>
                {on && <CircleCheck size={20} color={colors.purple} />}
              </Press>
            )
          })}
        </View>
      </Section>
      <Section title="Brand colour" subtitle="Used for buttons, highlights and your header.">
        <ColorField value={form.brandColor} swatches={SWATCHES} error={errors.brandColor} onChange={(brandColor) => set({ brandColor: brandColor.toUpperCase() })} />
      </Section>
      <Section title="Product layout">
        <Segmented
          options={[
            { value: 'grid', label: 'Grid of cards', icon: Grid2x2 },
            { value: 'list', label: 'Compact list', icon: List },
          ]}
          value={form.layout}
          onChange={(layout) => set({ layout })}
        />
      </Section>
      <Section title="Featured sections" subtitle="Choose what appears on your page, and in what order.">
        <View>
          {rows.map(({ key, on }, i) => {
            const label = SECTIONS.find((s) => s.key === key)!.label
            const at = shown.indexOf(key)
            return (
              <View key={key} style={[styles.section, i < rows.length - 1 && styles.line]}>
                <Toggle checked={on} label={`Show ${label}`} onChange={(v) => toggle(key, v)} />
                <Text variant="label" size={15} color={on ? colors.text : colors.textFaint} style={{ flex: 1 }}>
                  {label}
                </Text>
                {on && (
                  <>
                    <IconButton icon={ArrowUp} label={`Move ${label} up`} size={38} iconSize={18} disabled={at === 0} onPress={() => move(key, -1)} />
                    <IconButton icon={ArrowDown} label={`Move ${label} down`} size={38} iconSize={18} disabled={at === shown.length - 1} onPress={() => move(key, 1)} />
                  </>
                )}
              </View>
            )
          })}
        </View>
        <Problem>{errors.featuredSections}</Problem>
      </Section>
    </>
  )
}

const styles = StyleSheet.create({
  theme: { flexDirection: 'row', alignItems: 'center', gap: 13, padding: 11, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.white },
  themeOn: { borderColor: colors.purple, backgroundColor: colors.mist },
  sketch: { width: 74, height: 62, borderRadius: 10, overflow: 'hidden', backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border },
  section: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 54 },
  line: { borderBottomWidth: 1, borderBottomColor: colors.border },
})
