import { useEffect, useState } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { inTurn } from './inTurn'

const KEY = 'quiree.recents'
const MAX = 20
const queue = inTurn()

/** A profile or shop that was opened on this phone. */
export interface Recent {
  kind: 'person' | 'shop'
  slug: string
  name: string
  /** Job title or kind of shop. */
  note: string | null
  photoUrl: string | null
  at: number
}

const same = (a: Pick<Recent, 'kind' | 'slug'>, b: Pick<Recent, 'kind' | 'slug'>) => a.kind === b.kind && a.slug === b.slug
const read = async () => JSON.parse((await AsyncStorage.getItem(KEY)) ?? '[]') as Recent[]
const write = (list: Recent[]) => AsyncStorage.setItem(KEY, JSON.stringify(list))

/** Newest first, everyone once. */
export const recents = {
  list: () => queue(read).then((l) => l ?? []),
  add: (item: Omit<Recent, 'at'>, at = Date.now()) => queue(async () => write([{ ...item, at }, ...(await read()).filter((r) => !same(r, item))].slice(0, MAX))),
  remove: (item: Pick<Recent, 'kind' | 'slug'>) => queue(async () => write((await read()).filter((r) => !same(r, item)))),
  clear: () => queue(() => AsyncStorage.removeItem(KEY)),
}

/** Notes that this page was opened, once it has loaded. */
export function useRemember(item: Omit<Recent, 'at'> | null) {
  const text = item ? JSON.stringify(item) : null
  useEffect(() => {
    if (text) void recents.add(JSON.parse(text) as Omit<Recent, 'at'>)
  }, [text])
}

/** The list, read again each time `visible` turns true. Undefined until then. */
export function useRecents(visible: boolean) {
  const [list, setList] = useState<Recent[]>()
  useEffect(() => {
    if (visible) void recents.list().then(setList)
  }, [visible])
  return { list, setList }
}
