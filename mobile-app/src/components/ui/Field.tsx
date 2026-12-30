import { useState, type ComponentRef, type ReactNode, type Ref } from 'react'
import { StyleSheet, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native'
import { useProblemSpot } from '@/lib/problems'
import { colors, fonts, radius } from '@/theme'
import { ListRow } from './Card'
import { Check, ChevronDown, Eye, EyeOff, Search, X, type LucideIcon } from './icons'
import { IconButton } from './Button'
import { Press } from './Press'
import { Sheet } from './Sheet'
import { Text } from './Text'

export interface FieldShellProps {
  label?: string
  hint?: ReactNode
  error?: string | null
  required?: boolean
  style?: StyleProp<ViewStyle>
}

/** Label above, help or error text below. */
export function FieldShell({ label, hint, error, required, style, children }: FieldShellProps & { children: ReactNode }) {
  const spot = useProblemSpot(!!error)
  return (
    <View ref={spot} collapsable={false} style={[{ gap: 6 }, style]}>
      {label ? (
        <Text variant="label">
          {label}
          {required ? <Text variant="label" color={colors.danger}> *</Text> : null}
        </Text>
      ) : null}
      {children}
      {error ? (
        <Text variant="caption" color={colors.danger} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : hint ? (
        typeof hint === 'string' ? <Text variant="caption">{hint}</Text> : hint
      ) : null}
    </View>
  )
}

export interface TextFieldProps extends FieldShellProps, Omit<TextInputProps, 'style'> {
  icon?: LucideIcon
  /** Fixed text in front of the value, e.g. ₹ */
  prefix?: string
  right?: ReactNode
  inputRef?: Ref<ComponentRef<typeof TextInput>>
  /** Visible lines; more than one makes it a text area. */
  rows?: number
  /** Shows "12 / 200" under the field. */
  counter?: boolean
}

export function TextField({ label, hint, error, required, style, icon: Icon, prefix, right, inputRef, rows = 1, counter, value, onFocus, onBlur, editable = true, ...input }: TextFieldProps) {
  const [focused, setFocused] = useState(false)
  const multiline = rows > 1
  const count = counter && input.maxLength ? `${(value ?? '').length} / ${input.maxLength}` : null
  return (
    <FieldShell label={label} hint={hint} error={error} required={required} style={style}>
      <View style={[styles.box, multiline && styles.area, focused && styles.focused, !!error && styles.invalid, !editable && styles.disabled]}>
        {Icon && <Icon size={18} color={focused ? colors.purple : colors.textFaint} />}
        {prefix ? <Text color={colors.textMuted}>{prefix}</Text> : null}
        <TextInput
          ref={inputRef}
          accessibilityLabel={label ?? input.placeholder}
          placeholderTextColor={colors.textFaint}
          selectionColor={colors.hover}
          maxFontSizeMultiplier={1.3}
          multiline={multiline}
          textAlignVertical={multiline ? 'top' : 'center'}
          value={value}
          editable={editable}
          onFocus={(e) => {
            setFocused(true)
            onFocus?.(e)
          }}
          onBlur={(e) => {
            setFocused(false)
            onBlur?.(e)
          }}
          {...input}
          style={[styles.input, multiline && { minHeight: rows * 21 + 8, paddingVertical: 4, lineHeight: 21 }]}
        />
        {right}
      </View>
      {count ? (
        <Text variant="caption" align="right" style={{ marginTop: -2 }}>
          {count}
        </Text>
      ) : null}
    </FieldShell>
  )
}

export const TextArea = ({ rows = 4, ...rest }: TextFieldProps) => <TextField rows={rows} {...rest} />

export function PasswordField(props: TextFieldProps) {
  const [visible, setVisible] = useState(false)
  return (
    <TextField
      autoCapitalize="none"
      autoCorrect={false}
      {...props}
      secureTextEntry={!visible}
      right={<IconButton icon={visible ? EyeOff : Eye} label={visible ? 'Hide password' : 'Show password'} size={34} iconSize={18} color={colors.textMuted} onPress={() => setVisible((v) => !v)} />}
    />
  )
}

export function SearchField({ value, onChangeText, placeholder = 'Search', style }: { value: string; onChangeText: (v: string) => void; placeholder?: string; style?: StyleProp<ViewStyle> }) {
  return (
    <TextField
      icon={Search}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      autoCapitalize="none"
      autoCorrect={false}
      returnKeyType="search"
      style={style}
      right={value ? <IconButton icon={X} label="Clear search" size={30} iconSize={16} color={colors.textMuted} onPress={() => onChangeText('')} /> : undefined}
    />
  )
}

/** Looks like a text field, opens a picker when tapped. */
export function PressField({ label, hint, error, required, style, value, placeholder, icon: Icon = ChevronDown, onPress, onClear, disabled }: FieldShellProps & {
  value?: string | null
  placeholder?: string
  icon?: LucideIcon
  onPress: () => void
  onClear?: () => void
  disabled?: boolean
}) {
  const clearable = !!value && !!onClear && !disabled
  return (
    <FieldShell label={label} hint={hint} error={error} required={required} style={style}>
      {/* The clear button sits beside the field's own button, not inside it, so screen readers reach both. */}
      <View style={[styles.box, styles.pressBox, !!error && styles.invalid, disabled && styles.disabled]}>
        <Press onPress={onPress} disabled={disabled} scaleTo={0.99} accessibilityLabel={`${label ?? placeholder ?? 'Choose'}: ${value || 'not set'}`} style={[styles.pressMain, clearable && { paddingRight: 0 }]}>
          <Text numberOfLines={1} color={value ? colors.text : colors.textFaint} style={{ flex: 1 }}>
            {value || placeholder || 'Choose'}
          </Text>
          {!clearable && <Icon size={18} color={colors.textFaint} />}
        </Press>
        {clearable && <IconButton icon={X} label={`Clear ${label ?? ''}`.trim()} size={34} iconSize={16} color={colors.textMuted} onPress={onClear} style={{ marginRight: 6 }} />}
      </View>
    </FieldShell>
  )
}

export interface SelectOption<T extends string> {
  value: T
  label: string
  hint?: string
}

export function SelectField<T extends string>({ options, value, onChange, placeholder = 'Choose', searchable, ...shell }: FieldShellProps & {
  options: SelectOption<T>[]
  value: T | '' | null | undefined
  onChange: (value: T) => void
  placeholder?: string
  /** Shows a search box; on by default for long lists. */
  searchable?: boolean
  disabled?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const canSearch = searchable ?? options.length > 9
  const q = query.trim().toLowerCase()
  const shown = q ? options.filter((o) => `${o.label} ${o.hint ?? ''}`.toLowerCase().includes(q)) : options
  const current = options.find((o) => o.value === value)
  return (
    <>
      <PressField
        {...shell}
        value={current?.label}
        placeholder={placeholder}
        onPress={() => {
          setQuery('')
          setOpen(true)
        }}
      />
      <Sheet open={open} onClose={() => setOpen(false)} title={shell.label ?? placeholder}>
        {canSearch && <SearchField value={query} onChangeText={setQuery} />}
        <View>
          {shown.map((o, i) => (
            <ListRow
              key={o.value}
              title={o.label}
              subtitle={o.hint}
              last={i === shown.length - 1}
              right={o.value === value ? <Check size={18} color={colors.purple} /> : <View />}
              onPress={() => {
                setOpen(false)
                onChange(o.value)
              }}
            />
          ))}
          {shown.length === 0 && (
            <Text variant="small" align="center" style={{ paddingVertical: 20 }}>
              Nothing matches “{query}”.
            </Text>
          )}
        </View>
      </Sheet>
    </>
  )
}

const styles = StyleSheet.create({
  pressBox: { paddingHorizontal: 0, gap: 0 },
  pressMain: { flex: 1, minHeight: 46, flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 13 },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    minHeight: 48,
    paddingHorizontal: 13,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.white,
  },
  area: { alignItems: 'flex-start', paddingVertical: 8 },
  focused: { borderColor: colors.purple, boxShadow: '0 0 0 3px rgba(107, 63, 160, 0.14)' },
  invalid: { borderColor: colors.danger },
  disabled: { backgroundColor: '#f6f4f9', opacity: 0.7 },
  input: { flex: 1, minWidth: 0, minHeight: 40, paddingVertical: 8, paddingHorizontal: 0, fontFamily: fonts.regular, fontSize: 15, color: colors.text, outlineWidth: 0 },
})
