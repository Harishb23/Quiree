import type { ComponentType, ReactNode } from 'react'
import type { PublicMode } from '../types/api'

/**
 * Contract every resume template implements. Templates are pure presentational components:
 * all data arrives through props (from the backend), nothing is hard-coded.
 */
export interface TemplateProps {
  fullName: string
  photoUrl: string | null
  /** Permanent public profile URL (same URL as the QR code). */
  permanentUrl: string
  mode: PublicMode
  /** Viewer actions (Save Contact, Share, Add to Home Screen). Templates place this in their contact area. */
  actions?: ReactNode
  /** True when rendered as a miniature (gallery thumbnails): disable animations / heavy effects. */
  compact?: boolean
}

/** Parts of a profile a design may have no place for. `duties`: job texts and responsibilities, `responsibilities`: only the latter. */
export type OmittedPart =
  | 'services' | 'projects' | 'experience' | 'duties' | 'responsibilities' | 'achievements' | 'education' | 'certifications' | 'skills'
  | 'custom' | 'contact'

export interface TemplateDefinition {
  key: string
  name: string
  component: ComponentType<TemplateProps>
  /**
   * Full-page templates are the whole public profile (mobile-first landing page). Older templates are résumé
   * layouts shown behind the mobile profile card.
   */
  fullPage?: boolean
  /** Shown below a full-page design (RemainingSections), so that the full profile is always complete. */
  omits?: OmittedPart[]
  /** Light text on a dark page. */
  dark?: boolean
}
