import { sampleOwner } from '@/content/sampleProfile'
import { sampleBusinessFor, sampleModeFor } from '@/content/templateSamples'
import type { TemplateInfo } from '@/types/api'
import type { PublicBusiness } from '@/types/business'
import type { PreviewSource } from './useTemplateWorkspace'

// Sample content is made once per design so thumbnails don't redraw needlessly.
const profiles = new Map<string, PreviewSource>()
const businesses = new Map<string, PublicBusiness>()

export function sampleSource(t: Pick<TemplateInfo, 'key' | 'category'>): PreviewSource {
  let source = profiles.get(t.key)
  if (!source) profiles.set(t.key, (source = { ...sampleOwner, mode: sampleModeFor(t.category, t.key) }))
  return source
}

export function sampleBusiness(key: string): PublicBusiness {
  let business = businesses.get(key)
  if (!business) businesses.set(key, (business = sampleBusinessFor(key)))
  return business
}
