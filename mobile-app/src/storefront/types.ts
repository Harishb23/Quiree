import type { Storefront } from './useStorefront'

export interface DesignProps {
  v: Storefront
  /** Space for the phone's status bar. */
  topInset: number
  /** Scrolls to a section of the page. */
  jump: (id: string) => boolean
}
