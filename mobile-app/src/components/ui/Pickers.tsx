import { useState, type ReactNode } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { formatDate, formatMonth, formatTime } from '@/lib/format'
import { colors, radius } from '@/theme'
import { Button, IconButton } from './Button'
import { FieldShell, PressField, TextField, type FieldShellProps } from './Field'
import { Calendar, Check, ChevronLeft, ChevronRight, Clock } from './icons'
import { Press } from './Press'
import { Sheet } from './Sheet'
import { Text } from './Text'

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const pad = (n: number) => String(n).padStart(2, '0')
/** yyyy-MM-dd in the phone's own time zone. */
export const isoDay = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const today = () => isoDay(new Date())
export function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00`)
  d.setDate(d.getDate() + days)
  return isoDay(d)
}

function Cell({ label, selected, disabled, muted, onPress, wide }: { label: string; selected?: boolean; disabled?: boolean; muted?: boolean; onPress: () => void; wide?: boolean }) {
  return (
    <Press
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={label}
      accessibilityState={{ selected, disabled }}
      style={[wide ? styles.wideCell : styles.cell, selected && { backgroundColor: colors.purple }, muted && !selected && { backgroundColor: colors.lavender }]}
    >
      <Text variant="label" color={selected ? colors.white : disabled ? colors.textFaint : colors.text} style={disabled ? { opacity: 0.45 } : undefined}>
        {label}
      </Text>
    </Press>
  )
}

function YearGrid({ year, onPick }: { year: number; onPick: (y: number) => void }) {
  const now = new Date().getFullYear()
  const years = Array.from({ length: 90 }, (_, i) => now + 8 - i)
  return (
    <ScrollView style={{ maxHeight: 280 }} nestedScrollEnabled contentContainerStyle={styles.grid}>
      {years.map((y) => (
        <Cell key={y} wide label={String(y)} selected={y === year} onPress={() => onPick(y)} />
      ))}
    </ScrollView>
  )
}

interface DateProps extends FieldShellProps {
  /** yyyy-MM-dd */
  value: string | null | undefined
  onChange: (value: string | null) => void
  min?: string
  placeholder?: string
  clearable?: boolean
  disabled?: boolean
}

export function DateField({ value, onChange, min, placeholder = 'Choose a date', clearable = true, disabled, ...shell }: DateProps) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <PressField {...shell} icon={Calendar} disabled={disabled} value={formatDate(value)} placeholder={placeholder} onPress={() => setOpen(true)} onClear={clearable ? () => onChange(null) : undefined} />
      <Sheet open={open} onClose={() => setOpen(false)} title={shell.label ?? 'Choose a date'}>
        <CalendarView
          value={value ?? null}
          min={min}
          onPick={(d) => {
            setOpen(false)
            onChange(d)
          }}
        />
      </Sheet>
    </>
  )
}

export function CalendarView({ value, min, onPick }: { value: string | null; min?: string; onPick: (iso: string) => void }) {
  const start = value ? new Date(`${value}T00:00:00`) : new Date()
  const [view, setView] = useState({ year: start.getFullYear(), month: start.getMonth() })
  const [years, setYears] = useState(false)
  const first = new Date(view.year, view.month, 1)
  const offset = (first.getDay() + 6) % 7 // Monday first
  const days = new Date(view.year, view.month + 1, 0).getDate()
  const now = today()
  const shift = (by: number) => {
    const d = new Date(view.year, view.month + by, 1)
    setView({ year: d.getFullYear(), month: d.getMonth() })
  }
  return (
    <View style={{ gap: 12 }}>
      <View style={styles.nav}>
        <IconButton icon={ChevronLeft} label="Previous month" tone="soft" size={38} onPress={() => shift(-1)} />
        <Press onPress={() => setYears((y) => !y)} accessibilityLabel="Choose the year" style={{ paddingHorizontal: 14, paddingVertical: 8 }}>
          <Text variant="h3" color={colors.royal}>
            {MONTH_NAMES[view.month]} {view.year} {years ? '▴' : '▾'}
          </Text>
        </Press>
        <IconButton icon={ChevronRight} label="Next month" tone="soft" size={38} onPress={() => shift(1)} />
      </View>
      {years ? (
        <YearGrid
          year={view.year}
          onPick={(y) => {
            setView({ ...view, year: y })
            setYears(false)
          }}
        />
      ) : (
        <View>
          <View style={styles.week}>
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
              <Text key={i} variant="caption" align="center" style={styles.day}>
                {d}
              </Text>
            ))}
          </View>
          <View style={styles.month}>
            {Array.from({ length: offset }, (_, i) => (
              <View key={`e${i}`} style={styles.day} />
            ))}
            {Array.from({ length: days }, (_, i) => {
              const iso = `${view.year}-${pad(view.month + 1)}-${pad(i + 1)}`
              return (
                <View key={iso} style={styles.day}>
                  <Cell label={String(i + 1)} selected={iso === value} muted={iso === now} disabled={!!min && iso < min} onPress={() => onPick(iso)} />
                </View>
              )
            })}
          </View>
        </View>
      )}
    </View>
  )
}

/** Month and year only, stored as the first of that month (work history). */
export function MonthField({ value, onChange, placeholder = 'Month', disabled, ...shell }: Omit<DateProps, 'min' | 'clearable'>) {
  const [open, setOpen] = useState(false)
  const [year, setYear] = useState(new Date().getFullYear())
  const [years, setYears] = useState(false)
  const current = value ? { year: Number(value.slice(0, 4)), month: Number(value.slice(5, 7)) - 1 } : null
  return (
    <>
      <PressField
        {...shell}
        icon={Calendar}
        disabled={disabled}
        value={formatMonth(value)}
        placeholder={placeholder}
        onPress={() => {
          setYear(current?.year ?? new Date().getFullYear())
          setYears(false)
          setOpen(true)
        }}
        onClear={() => onChange(null)}
      />
      <Sheet open={open} onClose={() => setOpen(false)} title={shell.label ?? 'Month'}>
        <View style={styles.nav}>
          <IconButton icon={ChevronLeft} label="Previous year" tone="soft" size={38} onPress={() => setYear((y) => y - 1)} />
          <Press onPress={() => setYears((y) => !y)} accessibilityLabel="Choose the year" style={{ paddingHorizontal: 14, paddingVertical: 8 }}>
            <Text variant="h3" color={colors.royal}>
              {year} {years ? '▴' : '▾'}
            </Text>
          </Press>
          <IconButton icon={ChevronRight} label="Next year" tone="soft" size={38} onPress={() => setYear((y) => y + 1)} />
        </View>
        {years ? (
          <YearGrid
            year={year}
            onPick={(y) => {
              setYear(y)
              setYears(false)
            }}
          />
        ) : (
          <View style={styles.grid}>
            {MONTH_NAMES.map((name, m) => (
              <Cell
                key={name}
                wide
                label={name.slice(0, 3)}
                selected={current?.year === year && current.month === m}
                onPress={() => {
                  setOpen(false)
                  onChange(`${year}-${pad(m + 1)}-01`)
                }}
              />
            ))}
          </View>
        )}
      </Sheet>
    </>
  )
}

/** Time of day as "HH:mm" (24-hour), shown and picked in 12-hour form. */
export function TimeField({ value, onChange, placeholder = 'Time', disabled, ...shell }: FieldShellProps & { value: string | null | undefined; onChange: (value: string) => void; placeholder?: string; disabled?: boolean }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <PressField {...shell} icon={Clock} disabled={disabled} value={formatTime(value)} placeholder={placeholder} onPress={() => setOpen(true)} />
      <Sheet open={open} onClose={() => setOpen(false)} title={shell.label ?? 'Choose a time'}>
        {open ? (
          <TimeView
            value={value ?? '09:00'}
            onDone={(v) => {
              setOpen(false)
              onChange(v)
            }}
          />
        ) : (
          <View />
        )}
      </Sheet>
    </>
  )
}

export function TimeView({ value, onDone }: { value: string; onDone: (hhmm: string) => void }) {
  const [h24, m] = value.split(':').map(Number) as [number, number]
  const [hour, setHour] = useState(h24 % 12 === 0 ? 12 : h24 % 12)
  const [minute, setMinute] = useState(m)
  const [pm, setPm] = useState(h24 >= 12)
  const minutes = Array.from({ length: 12 }, (_, i) => i * 5)
  if (!minutes.includes(minute)) minutes.push(minute)
  minutes.sort((a, b) => a - b)
  const result = `${pad((hour % 12) + (pm ? 12 : 0))}:${pad(minute)}`
  return (
    <View style={{ gap: 14 }}>
      <Text variant="display" align="center">
        {formatTime(result)}
      </Text>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {(['am', 'pm'] as const).map((x) => (
          <Button key={x} size="sm" style={{ flex: 1 }} variant={(x === 'pm') === pm ? 'primary' : 'secondary'} onPress={() => setPm(x === 'pm')}>
            {x.toUpperCase()}
          </Button>
        ))}
      </View>
      <Text variant="overline">Hour</Text>
      <View style={styles.grid}>
        {[12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((h) => (
          <Cell key={h} wide label={String(h)} selected={h === hour} onPress={() => setHour(h)} />
        ))}
      </View>
      <Text variant="overline">Minute</Text>
      <View style={styles.grid}>
        {minutes.map((x) => (
          <Cell key={x} wide label={pad(x)} selected={x === minute} onPress={() => setMinute(x)} />
        ))}
      </View>
      <Button full icon={Check} onPress={() => onDone(result)}>
        Set {formatTime(result)}
      </Button>
    </View>
  )
}

const HEX = /^#[0-9a-f]{6}$/i
const HUES = [0, 25, 45, 90, 140, 170, 200, 225, 260, 285, 320, 345]
const SHADES = [
  { s: 75, l: 28 },
  { s: 65, l: 40 },
  { s: 65, l: 55 },
  { s: 70, l: 78 },
]

function hslToHex(h: number, s: number, l: number): string {
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100)
  const channel = (n: number) => {
    const k = (n + h / 30) % 12
    return Math.round(255 * (l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))))
      .toString(16)
      .padStart(2, '0')
  }
  return `#${channel(0)}${channel(8)}${channel(4)}`.toUpperCase()
}

function Swatch({ color, selected, onPress, size = 34 }: { color: string; selected?: boolean; onPress: () => void; size?: number }) {
  return (
    <Press onPress={onPress} scaleTo={0.88} accessibilityLabel={`Colour ${color}`} accessibilityState={{ selected }} style={[styles.swatch, { width: size, height: size, borderRadius: size / 2 }, selected && { borderColor: colors.purple }]}>
      <View style={{ width: size - 8, height: size - 8, borderRadius: size, backgroundColor: color, borderWidth: 1, borderColor: 'rgba(48,36,61,0.12)' }} />
    </Press>
  )
}

/** Brand swatches plus a full palette and hex box for custom colours. */
export function ColorField({ value, onChange, swatches, onReset, children, ...shell }: FieldShellProps & {
  value: string | null | undefined
  onChange: (hex: string) => void
  swatches: string[]
  onReset?: () => void
  children?: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(value ?? '#6B3FA0')
  const same = (c: string) => c.toUpperCase() === (value ?? '').toUpperCase()
  const custom = !!value && !swatches.some(same)
  const normalized = draft.startsWith('#') ? draft : `#${draft}`
  return (
    <FieldShell {...shell}>
      <View style={styles.swatches}>
        {swatches.map((c) => (
          <Swatch key={c} color={c} selected={same(c)} onPress={() => onChange(c)} />
        ))}
        {custom && <Swatch color={value!} selected onPress={() => setOpen(true)} />}
        <Button
          size="sm"
          variant="secondary"
          onPress={() => {
            setDraft(value ?? '#6B3FA0')
            setOpen(true)
          }}
        >
          More
        </Button>
        {onReset && value ? (
          <Button size="sm" variant="ghost" onPress={onReset}>
            Reset
          </Button>
        ) : null}
      </View>
      {children}
      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title={shell.label ?? 'Choose a colour'}
        footer={
          <Button
            style={{ flex: 1 }}
            disabled={!HEX.test(normalized)}
            onPress={() => {
              onChange(normalized.toUpperCase())
              setOpen(false)
            }}
          >
            Use this colour
          </Button>
        }
      >
        <View style={{ height: 64, borderRadius: radius.md, backgroundColor: HEX.test(normalized) ? normalized : colors.soft }} />
        <View style={{ gap: 6 }}>
          {SHADES.map(({ s, l }) => (
            <View key={l} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              {HUES.map((h) => {
                const hex = hslToHex(h, s, l)
                return <Swatch key={h} size={26} color={hex} selected={hex === normalized.toUpperCase()} onPress={() => setDraft(hex)} />
              })}
            </View>
          ))}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            {['#000000', '#111111', '#30243D', '#444444', '#666666', '#888888', '#AAAAAA', '#CCCCCC', '#E5E5E5', '#F5F5F5', '#FBF5E6', '#FFFFFF'].map((hex) => (
              <Swatch key={hex} size={26} color={hex} selected={hex === normalized.toUpperCase()} onPress={() => setDraft(hex)} />
            ))}
          </View>
        </View>
        <TextField
          label="Hex code"
          value={draft}
          onChangeText={setDraft}
          maxLength={7}
          autoCapitalize="characters"
          autoCorrect={false}
          placeholder="#6B3FA0"
          error={HEX.test(normalized) ? null : 'Use a hex colour like #6B3FA0.'}
        />
      </Sheet>
    </FieldShell>
  )
}

const styles = StyleSheet.create({
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  week: { flexDirection: 'row' },
  month: { flexDirection: 'row', flexWrap: 'wrap' },
  day: { width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 2 },
  cell: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  wideCell: { width: '22.8%', height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.mist },
  swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center' },
  swatch: { alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'transparent' },
})
