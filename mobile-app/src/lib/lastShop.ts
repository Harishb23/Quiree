import type { BusinessSummary } from '@/types/business'
import { localCache } from './localCache'

const NAME = 'last-shop'

/** The shop someone last worked in, or the only one there is. */
export const lastShop = {
  get(): string | null {
    const shops = localCache.get<BusinessSummary[]>('businesses')
    const last = localCache.get<string>(NAME)
    if (last && (!shops || shops.some((s) => s.id === last))) return last
    return shops?.length === 1 ? shops[0]!.id : null
  },
  set: (id: string) => localCache.set(NAME, id),
}
