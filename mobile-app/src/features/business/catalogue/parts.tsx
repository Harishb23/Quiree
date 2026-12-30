import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { Img } from '@/components/ui/Avatar'
import { IconButton } from '@/components/ui/Button'
import { Toggle } from '@/components/ui/Controls'
import { Pencil, Trash2, type LucideIcon } from '@/components/ui/icons'
import { Text } from '@/components/ui/Text'
import { colors, radius } from '@/theme'

export function Thumb({ src, icon: Icon, size = 72 }: { src: string | null | undefined; icon: LucideIcon; size?: number }) {
  const box = { width: size, height: size, borderRadius: radius.md }
  if (src) return <Img src={src} style={box} />
  return (
    <View style={[box, styles.blank]}>
      <Icon size={size * 0.36} color={colors.mutedPurple} />
    </View>
  )
}

/** Bottom line of a card: a switch with its state in words, then edit and delete. */
export function CardActions({ name, checked, onLabel, offLabel, toggleLabel, busy, onToggle, onEdit, onDelete }: {
  name: string
  checked: boolean
  onLabel: string
  offLabel: string
  toggleLabel: string
  busy: boolean
  onToggle: (value: boolean) => void
  onEdit: () => void
  onDelete: () => void
}) {
  return (
    <View style={styles.actions}>
      <Toggle checked={checked} disabled={busy} label={toggleLabel} onChange={onToggle} />
      <Text variant="small" style={{ flex: 1 }}>
        {checked ? onLabel : offLabel}
      </Text>
      <IconButton icon={Pencil} label={`Edit ${name}`} size={40} iconSize={18} onPress={onEdit} />
      <IconButton icon={Trash2} label={`Delete ${name}`} size={40} iconSize={18} color={colors.danger} disabled={busy} onPress={onDelete} />
    </View>
  )
}

export const Badges = ({ children }: { children: ReactNode }) => <View style={styles.badges}>{children}</View>

const styles = StyleSheet.create({
  blank: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.soft },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 10, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 10 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
})
