import { useState, type ReactNode } from 'react'
import { View } from 'react-native'
import { router } from 'expo-router'
import { Button, IconButton } from '@/components/ui/Button'
import { Card, CardHeader, ListRow } from '@/components/ui/Card'
import { ProgressBar } from '@/components/ui/Feedback'
import { X } from '@/components/ui/icons'
import { localCache } from '@/lib/localCache'
import type { Progress } from '@/lib/nextSteps'

const AT_FIRST = 3

/**
 * What to do next, each line leading right to the place for it. `name` is what the phone remembers "hide" under.
 * With an `action` (something that is still missing for everything to work) the card stays until that is done.
 */
export function NextSteps({ name, title, note, progress: { steps, done, total }, action }: { name: string; title: string; note?: string; progress: Progress; action?: ReactNode }) {
  const [all, setAll] = useState(false)
  const [hidden, setHidden] = useState(() => !!localCache.get(name))
  if (!action && (hidden || !steps.length)) return null
  const shown = all ? steps : steps.slice(0, AT_FIRST)

  function hide() {
    localCache.set(name, true)
    setHidden(true)
  }

  return (
    <Card style={{ gap: 12 }}>
      <CardHeader title={title} subtitle={note ?? `${done} of ${total} done`} action={action ? undefined : <IconButton icon={X} label="Hide these tips" size={36} onPress={hide} />} />
      <ProgressBar value={(done / total) * 100} label={`${done} of ${total} done`} />
      <View style={{ marginBottom: -6 }}>
        {shown.map((s, i) => (
          <ListRow key={s.title} icon={s.icon} title={s.title} subtitle={s.text} last={i === shown.length - 1} onPress={() => (s.tab ? router.navigate(s.href as never) : router.push(s.href as never))} />
        ))}
      </View>
      {shown.length < steps.length && (
        <Button size="sm" variant="ghost" onPress={() => setAll(true)}>
          {`Show ${steps.length - shown.length} more`}
        </Button>
      )}
      {action}
    </Card>
  )
}
