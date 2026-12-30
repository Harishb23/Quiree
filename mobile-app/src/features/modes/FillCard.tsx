import { router } from 'expo-router'
import { Card, CardHeader, ListRow } from '@/components/ui/Card'
import { Plus } from '@/components/ui/icons'
import { useUi } from '@/context/UiContext'
import { modeTypes } from '@/lib/modeTypes'
import type { ModeSummary } from '@/types/api'
import { MAIN_SECTIONS } from './sections'

/** Straight to the skills, experience, projects and education of a card. */
export function FillCard({ cards }: { cards: ModeSummary[] }) {
  const ui = useUi()
  if (!cards.length) return null

  async function open(section: string) {
    const id =
      cards.length > 1
        ? await ui.choose({ title: 'Which card?', choices: cards.map((c) => ({ value: c.id, label: c.modeName, hint: c.designation ?? undefined, icon: modeTypes[c.modeType].icon })) })
        : cards[0]!.id
    if (id) router.push(`/personal/mode/${id}?section=${section}` as never)
  }

  return (
    <Card>
      <CardHeader title="Add to your card" subtitle="Shown on your full profile." />
      {MAIN_SECTIONS.map((s) => (
        <ListRow key={s.value} icon={s.icon} title={s.label} subtitle={s.text} onPress={() => void open(s.value)} />
      ))}
      <ListRow icon={Plus} title="Everything else" subtitle="Achievements, certifications, services…" onPress={() => void open('all')} last />
    </Card>
  )
}
