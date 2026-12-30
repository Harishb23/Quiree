import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from '@/components/ui/Button'
import { Chip } from '@/components/ui/Controls'
import { TextField } from '@/components/ui/Field'
import { Plus, X } from '@/components/ui/icons'
import { Press } from '@/components/ui/Press'
import { Text } from '@/components/ui/Text'
import { groupBy } from '@/lib/format'
import { colors, radius } from '@/theme'
import type { Skill } from '@/types/api'

/** Skills grouped by category; suggested categories follow the professional role. */
export function SkillsEditor({ skills, onChange, suggested }: { skills: Skill[]; onChange: (skills: Skill[]) => void; suggested: string[] }) {
  const [name, setName] = useState('')
  const [category, setCategory] = useState(suggested[0] ?? '')

  function add() {
    const n = name.trim()
    if (!n) return
    const c = category.trim()
    const exists = skills.some((s) => s.name.toLowerCase() === n.toLowerCase() && (s.category ?? '') === c)
    if (!exists && skills.length < 60) onChange([...skills, { name: n, category: c || null }])
    setName('')
  }

  return (
    <View style={{ gap: 14 }}>
      <TextField label="Category" placeholder="Category" value={category} maxLength={80} onChangeText={setCategory} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {suggested.map((c) => (
          <Chip key={c} label={c} selected={c === category} onPress={() => setCategory(c)} />
        ))}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10 }}>
        <TextField style={{ flex: 1 }} label="Skill" placeholder="e.g. React, Payroll, SEO" value={name} maxLength={80} onChangeText={setName} returnKeyType="done" submitBehavior="submit" onSubmitEditing={add} />
        <Button icon={Plus} disabled={!name.trim()} onPress={add}>
          Add
        </Button>
      </View>
      {skills.length === 0 ? (
        <Text variant="small">No skills yet. Add skills and group them by category.</Text>
      ) : (
        groupBy(skills, (s) => s.category, 'Other Skills').map((g) => (
          <View key={g.name} style={{ gap: 8 }}>
            <Text variant="overline">{g.name}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {g.items.map((s) => (
                <Press key={`${s.category}-${s.name}`} accessibilityLabel={`Remove ${s.name}`} onPress={() => onChange(skills.filter((x) => x !== s))} style={styles.tag}>
                  <Text variant="label" color={colors.royal}>
                    {s.name}
                  </Text>
                  <X size={14} color={colors.mutedPurple} />
                </Press>
              ))}
            </View>
          </View>
        ))
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  tag: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 36, paddingLeft: 13, paddingRight: 10, borderRadius: radius.pill, backgroundColor: colors.lavender },
})
