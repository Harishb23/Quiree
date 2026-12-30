import type { SocialLink, SocialPlatform } from '@/types/api'
import { normalizeUrlInput, normalizeWhatsApp } from '@/lib/url'

export const SOCIAL_PLATFORM_ORDER: SocialPlatform[] = ['LinkedIn', 'GitHub', 'Instagram', 'Facebook', 'WhatsApp', 'Twitter', 'YouTube', 'Website']

export const platformLabels: Record<SocialPlatform, string> = {
  LinkedIn: 'LinkedIn',
  Instagram: 'Instagram',
  Facebook: 'Facebook',
  WhatsApp: 'WhatsApp',
  GitHub: 'GitHub',
  Twitter: 'X (Twitter)',
  YouTube: 'YouTube',
  Website: 'Website',
}

export const socialPlaceholders: Record<SocialPlatform, string> = {
  LinkedIn: 'linkedin.com/in/your-name',
  GitHub: 'github.com/your-name',
  Instagram: 'instagram.com/your-name',
  Facebook: 'facebook.com/your-name',
  WhatsApp: '+91 98765 43210 or wa.me link',
  Twitter: 'x.com/your-name',
  YouTube: 'youtube.com/@your-channel',
  Website: 'yourwebsite.com',
}

/** Converts what the user typed into the absolute URL the API expects. */
export function normalizeSocialLinks(links: SocialLink[]): SocialLink[] {
  return links
    .map((l) => ({
      platform: l.platform,
      url: l.platform === 'WhatsApp' ? normalizeWhatsApp(l.url) : normalizeUrlInput(l.url),
    }))
    .filter((l) => l.url)
}

/**
 * Empty links aren't sent, so messages from the check and the server count only the others ("socialLinks[0].Url").
 * This names them after their row in the form instead ("socialLinks.2").
 */
export function linkErrorsToRows(errors: Record<string, string>, sent: SocialLink[], rows: SocialLink[]): Record<string, string> {
  return Object.fromEntries(
    Object.entries(errors).map(([key, message]) => {
      const place = /^socialLinks[.[](\d+)/.exec(key)
      const row = place ? rows.findIndex((l) => l.platform === sent[Number(place[1])]?.platform) : -1
      return [row < 0 ? key : `socialLinks.${row}`, message]
    }),
  )
}

/** The messages of the link rows, by row. */
export function linkErrors(errors: Record<string, string>): Record<number, string> {
  return Object.fromEntries(Object.entries(errors).flatMap(([key, message]) => (key.startsWith('socialLinks.') ? [[Number(key.split('.')[1]), message]] : [])))
}
