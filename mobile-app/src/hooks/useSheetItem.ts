import { useState } from 'react'

/**
 * What an "add / edit" sheet is showing. The item stays while the sheet slides away, and every opening gets a new
 * `key` so the form inside starts fresh.
 */
export function useSheetItem<T>() {
  const [state, setState] = useState<{ item: T | null; open: boolean; key: number }>({ item: null, open: false, key: 0 })
  return {
    ...state,
    show: (item: T) => setState((s) => ({ item, open: true, key: s.key + 1 })),
    /** Swaps the item but keeps what is typed (a picture was uploaded). */
    update: (item: T) => setState((s) => ({ ...s, item })),
    hide: () => setState((s) => ({ ...s, open: false })),
  }
}
