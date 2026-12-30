import { useCallback, useState } from 'react'
import { usePreventRemove } from 'expo-router'
import { Pencil, Save, Trash2 } from '@/components/ui/icons'
import { useUi } from '@/context/UiContext'

/**
 * Asks before leaving a form with unsaved changes, and can save them right there. Returns a function to call right
 * before the form itself navigates away (after saving), so that doesn't ask.
 */
export function useUnsavedGuard(
  dirty: boolean,
  { save, onDiscard }: {
    /** Saves the form; false when something has to be put right first. */
    save?: () => Promise<boolean>
    onDiscard?: () => void
  } = {},
): () => void {
  const ui = useUi()
  const [leaving, setLeaving] = useState(false)

  async function ask(): Promise<boolean> {
    const discard = save
      ? await ui.choose({
          title: 'Save your changes?',
          choices: [
            { value: 'save', label: 'Save and leave', icon: Save },
            { value: 'discard', label: 'Leave without saving', icon: Trash2, danger: true },
            { value: 'stay', label: 'Keep editing', icon: Pencil },
          ],
        })
      : (await ui.confirm({ title: 'Discard your changes?', message: 'You have changes that haven’t been saved yet.', confirmLabel: 'Discard', cancelLabel: 'Keep editing', danger: true }))
        ? 'discard'
        : 'stay'
    if (discard === 'save') return save!()
    if (discard !== 'discard') return false
    onDiscard?.()
    return true
  }

  const disable = usePreventRemove(dirty && !leaving, ({ repeat }) => {
    void ask().then((ok) => {
      if (!ok) return
      setLeaving(true)
      repeat()
    })
  })
  return useCallback(() => {
    setLeaving(true)
    disable()
  }, [disable])
}
