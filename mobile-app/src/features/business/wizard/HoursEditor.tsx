import { StyleSheet, View } from 'react-native'
import { Button, IconButton } from '@/components/ui/Button'
import { Checkbox, Toggle } from '@/components/ui/Controls'
import { TextField } from '@/components/ui/Field'
import { Copy, Plus, Trash2 } from '@/components/ui/icons'
import { addDays, DateField, TimeField, today } from '@/components/ui/Pickers'
import { Text } from '@/components/ui/Text'
import { applyMondayToWeekdays } from '@/lib/forms/businessForm'
import { colors, radius } from '@/theme'
import type { SpecialHour, WorkingHour } from '@/types/business'
import { Nothing, Problem, Section, type StepProps } from './parts'

function Times({ opens, closes, onChange }: { opens: string | null; closes: string | null; onChange: (patch: { opens?: string; closes?: string }) => void }) {
  return (
    <View style={styles.times}>
      <TimeField value={opens} placeholder="Opens" style={{ flex: 1 }} onChange={(v) => onChange({ opens: v })} />
      <Text variant="small">to</Text>
      <TimeField value={closes} placeholder="Closes" style={{ flex: 1 }} onChange={(v) => onChange({ closes: v })} />
    </View>
  )
}

export function WeeklyHours({ form, set, errors }: StepProps) {
  const update = (day: WorkingHour['day'], patch: Partial<WorkingHour>) => set({ workingHours: form.workingHours.map((h) => (h.day === day ? { ...h, ...patch } : h)) })
  return (
    <Section title="Weekly opening hours" subtitle="Customers see whether you’re open right now, in your local time.">
      <View>
        {form.workingHours.map((h, i) => (
          <View key={h.day} style={[styles.day, i < form.workingHours.length - 1 && styles.line]}>
            <View style={styles.dayHead}>
              <Text variant="label" size={15} style={{ flex: 1 }}>
                {h.day}
              </Text>
              <Text variant="caption" color={h.isClosed ? colors.textFaint : colors.success} weight="medium">
                {h.isClosed ? 'Closed' : 'Open'}
              </Text>
              <Toggle
                checked={!h.isClosed}
                label={`Open on ${h.day}`}
                onChange={(open) => update(h.day, open ? { isClosed: false, opens: h.opens ?? '10:00', closes: h.closes ?? '20:00' } : { isClosed: true })}
              />
            </View>
            {!h.isClosed && <Times opens={h.opens} closes={h.closes} onChange={(patch) => update(h.day, patch)} />}
            <Problem>{errors[`hours.${h.day}`]}</Problem>
          </View>
        ))}
      </View>
      <Button size="sm" variant="secondary" icon={Copy} onPress={() => set({ workingHours: applyMondayToWeekdays(form.workingHours) })}>
        Copy Monday to Tue–Fri
      </Button>
    </Section>
  )
}

export function SpecialDates({ form, set, errors }: StepProps) {
  const list = form.specialHours
  const update = (index: number, patch: Partial<SpecialHour>) => set({ specialHours: list.map((s, i) => (i === index ? { ...s, ...patch } : s)) })
  /** The first free day from tomorrow on, so two rows never start with the same date. */
  function add() {
    let date = addDays(today(), 1)
    while (list.some((s) => s.date === date)) date = addDays(date, 1)
    set({ specialHours: [...list, { date, isClosed: true, opens: null, closes: null, note: null }] })
  }
  return (
    <Section title="Holidays & special dates" subtitle="Override the weekly hours for festivals, holidays or events.">
      {list.length === 0 && <Nothing>No special dates yet.</Nothing>}
      {list.map((s, i) => (
        <View key={i} style={styles.special}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
            <DateField label="Date" value={s.date} clearable={false} style={{ flex: 1 }} onChange={(date) => date && update(i, { date })} />
            <IconButton icon={Trash2} label="Remove this date" color={colors.danger} onPress={() => set({ specialHours: list.filter((_, n) => n !== i) })} />
          </View>
          <Checkbox label="Closed all day" checked={s.isClosed} onChange={(closed) => update(i, closed ? { isClosed: true } : { isClosed: false, opens: s.opens ?? '10:00', closes: s.closes ?? '14:00' })} />
          {!s.isClosed && <Times opens={s.opens} closes={s.closes} onChange={(patch) => update(i, patch)} />}
          <TextField label="Note (optional)" placeholder="e.g. Diwali" maxLength={150} value={s.note ?? ''} onChangeText={(note) => update(i, { note })} />
          <Problem>{errors[`special.${i}`]}</Problem>
        </View>
      ))}
      <Problem>{errors.specialHours}</Problem>
      <Button size="sm" variant="secondary" icon={Plus} disabled={list.length >= 60} onPress={add}>
        Add date
      </Button>
    </Section>
  )
}

const styles = StyleSheet.create({
  day: { gap: 10, paddingVertical: 12 },
  dayHead: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  line: { borderBottomWidth: 1, borderBottomColor: colors.border },
  times: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  special: { gap: 11, padding: 13, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.mist },
})
