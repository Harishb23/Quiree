import type { SocialPlatform } from '@/types/api'

export interface ProfileClick {
  type: 'ContactClick' | 'SocialClick'
  detail: string
}

/** Turns a tapped profile link into an analytics event (contact channels and social links). */
export function classifyProfileLink(href: string, meta?: { social?: SocialPlatform; action?: string }): ProfileClick | null {
  if (href.startsWith('tel:')) return { type: 'ContactClick', detail: 'phone' }
  if (href.startsWith('mailto:')) return { type: 'ContactClick', detail: 'email' }
  if (/wa\.me|whatsapp\.com/i.test(href)) return { type: 'ContactClick', detail: 'whatsapp' }
  if (/google\.[a-z.]+\/maps|maps\.google/i.test(href)) return { type: 'ContactClick', detail: 'directions' }
  if (meta?.social) return { type: 'SocialClick', detail: meta.social.toLowerCase() }
  if (meta?.action === 'website') return { type: 'ContactClick', detail: 'website' }
  return null
}
