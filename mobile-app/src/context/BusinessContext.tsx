import { createContext, useContext } from 'react'
import type { BusinessDetail, BusinessRole } from '@/types/business'

export interface BusinessValue {
  business: BusinessDetail
  /** True when the signed-in person's role is at least `minimum` (the server checks this too). */
  can: (minimum: BusinessRole) => boolean
  setBusiness: (b: BusinessDetail) => void
  reload: () => Promise<void>
  /** Base path of this business's screens, e.g. /manage/<id> */
  base: string
}

export const BusinessContext = createContext<BusinessValue | null>(null)

/** The business whose screens are open. */
export function useBusiness(): BusinessValue {
  const ctx = useContext(BusinessContext)
  if (!ctx) throw new Error('useBusiness must be used inside a business area')
  return ctx
}
