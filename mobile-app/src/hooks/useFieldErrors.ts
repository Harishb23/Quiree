import { useCallback, useState } from 'react'
import { useUi } from '@/context/UiContext'
import { entryChanged } from '@/lib/forms/entries'
import { showFirstProblem } from '@/lib/problems'

const isWrong = (errors: object) => Object.values(errors).some(Boolean)

/**
 * Messages shown under the fields of a form. New ones come into view by themselves.
 * - `check` takes what the form's own rules found and says whether it can be saved.
 * - `setErrors` is for what the server answered.
 * - `edited` takes away the messages of the fields that changed. `editedList` does it for a list of entries (jobs,
 *   links…), whose messages are named like "projects.0.title" or "socialLinks.2", and `forget` for any others.
 */
export function useFieldErrors<T extends Record<string, string | undefined> = Record<string, string>>() {
  const { toast } = useUi()
  const [errors, change] = useState<T>({} as T)
  const setErrors = useCallback((next: T) => {
    change(next)
    if (isWrong(next)) showFirstProblem()
  }, [])
  const check = useCallback(
    (found: T) => {
      setErrors(found)
      if (isWrong(found)) toast.error('Please fix the highlighted fields.')
      return !isWrong(found)
    },
    [setErrors, toast],
  )
  const forget = useCallback((drop: (key: string) => boolean) => change((e) => without(e, drop)), [])
  const edited = useCallback((...fields: (keyof T & string)[]) => forget((key) => fields.includes(key)), [forget])
  const editedList = useCallback((list: string, before: readonly object[], after: readonly object[]) => forget((key) => entryChanged(key, list, before, after)), [forget])
  return { errors, setErrors, check, edited, editedList, forget }
}

function without<T extends object>(errors: T, drop: (key: string) => boolean): T {
  const kept = Object.entries(errors).filter(([key]) => !drop(key))
  return kept.length === Object.keys(errors).length ? errors : (Object.fromEntries(kept) as T)
}
