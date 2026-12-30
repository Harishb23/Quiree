import { useState, type ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button, IconButton } from '@/components/ui/Button'
import { ArrowDown, ArrowUp, ChevronDown, ChevronUp, CircleAlert, Plus, Trash2 } from '@/components/ui/icons'
import { Press } from '@/components/ui/Press'
import { Text } from '@/components/ui/Text'
import { useUi } from '@/context/UiContext'
import { colors, radius } from '@/theme'

/**
 * List of similar entries (jobs, projects…) that open one at a time, so a long résumé stays easy to move around on
 * a small screen.
 */
export function RepeatableList<T extends object>({ items, onChange, createItem, renderItem, itemTitle, addLabel, emptyText, max = 30, hasError }: {
  items: T[]
  onChange: (items: T[]) => void
  createItem: () => T
  renderItem: (item: T, update: (patch: Partial<T>) => void, index: number) => ReactNode
  itemTitle: (item: T) => string
  addLabel: string
  emptyText: string
  max?: number
  /** True when entry `index` has a mistake in it. */
  hasError?: (index: number) => boolean
}) {
  const ui = useUi()
  const [open, setOpen] = useState<number | null>(() => {
    const wrong = items.findIndex((_, i) => hasError?.(i))
    return wrong >= 0 ? wrong : null
  })

  function move(from: number, to: number) {
    const next = [...items]
    next.splice(to, 0, ...next.splice(from, 1))
    onChange(next)
    setOpen(to)
  }

  async function remove(index: number) {
    const name = itemTitle(items[index]!).trim()
    if (name && !(await ui.confirm({ title: 'Remove this entry?', message: `“${name}” will be removed when you save.`, confirmLabel: 'Remove', danger: true }))) return
    onChange(items.filter((_, i) => i !== index))
    setOpen(null)
  }

  return (
    <View style={{ gap: 10 }}>
      {items.length === 0 && (
        <View style={styles.empty}>
          <Text variant="small" align="center">
            {emptyText}
          </Text>
        </View>
      )}
      {items.map((item, index) => {
        const expanded = open === index
        const wrong = hasError?.(index)
        return (
          <View key={index} style={[styles.item, expanded && { borderColor: colors.lavenderStrong }, wrong && { borderColor: colors.danger }]}>
            <Press onPress={() => setOpen(expanded ? null : index)} accessibilityState={{ expanded }} accessibilityLabel={itemTitle(item) || `Entry ${index + 1}`} scaleTo={0.99} style={styles.head}>
              {wrong && <CircleAlert size={17} color={colors.danger} />}
              <Text variant="label" size={15} numberOfLines={expanded ? 2 : 1} style={{ flex: 1 }} color={itemTitle(item) ? colors.text : colors.textFaint}>
                {itemTitle(item) || `New entry`}
              </Text>
              {expanded ? <ChevronUp size={19} color={colors.textMuted} /> : <ChevronDown size={19} color={colors.textMuted} />}
            </Press>
            {expanded && (
              <View style={styles.body}>
                {renderItem(item, (patch) => onChange(items.map((x, i) => (i === index ? { ...x, ...patch } : x))), index)}
                <View style={styles.tools}>
                  <IconButton icon={ArrowUp} label="Move up" tone="outline" disabled={index === 0} onPress={() => move(index, index - 1)} />
                  <IconButton icon={ArrowDown} label="Move down" tone="outline" disabled={index === items.length - 1} onPress={() => move(index, index + 1)} />
                  <View style={{ flex: 1 }} />
                  <Button size="sm" variant="ghost" icon={Trash2} onPress={() => void remove(index)}>
                    Remove
                  </Button>
                </View>
              </View>
            )}
          </View>
        )
      })}
      {items.length < max && (
        <Button
          variant="secondary"
          icon={Plus}
          onPress={() => {
            onChange([...items, createItem()])
            setOpen(items.length)
          }}
        >
          {addLabel}
        </Button>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  empty: { padding: 18, borderRadius: radius.md, borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.borderStrong, backgroundColor: colors.mist },
  item: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, backgroundColor: colors.white, overflow: 'hidden' },
  head: { flexDirection: 'row', alignItems: 'center', gap: 9, minHeight: 50, paddingHorizontal: 14, paddingVertical: 11 },
  body: { gap: 14, paddingHorizontal: 14, paddingBottom: 14 },
  tools: { flexDirection: 'row', alignItems: 'center', gap: 8 },
})
