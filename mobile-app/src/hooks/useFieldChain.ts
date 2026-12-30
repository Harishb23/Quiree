import { useCallback, useRef, type ComponentRef } from 'react'
import type { TextInput } from 'react-native'

type Input = ComponentRef<typeof TextInput>

/** Makes the keyboard's "Next" key jump from field to field, in the order of `names`. After the last one, `done` runs. */
export function useFieldChain<T extends string>(names: readonly T[], done?: () => void) {
  const inputs = useRef(new Map<T, Input>())
  const put = useCallback((name: T, input: Input | null) => {
    if (input) inputs.current.set(name, input)
    else inputs.current.delete(name)
  }, [])
  const focus = useCallback((name: T) => inputs.current.get(name)?.focus(), [])
  const props = (name: T) => {
    const next = names[names.indexOf(name) + 1]
    return {
      inputRef: (input: Input | null) => put(name, input),
      returnKeyType: next ? 'next' : done ? 'go' : 'done',
      submitBehavior: next ? 'submit' : 'blurAndSubmit',
      onSubmitEditing: () => (next ? focus(next) : done?.()),
    } as const
  }
  return { props, focus }
}
