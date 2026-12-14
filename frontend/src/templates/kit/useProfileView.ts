import { useMemo, type CSSProperties } from 'react'
import type { ModeAppearance, PublicMode, SectionVisibilityKey } from '../../types/api'
import { deriveResumeData } from '../shared/useResumeData'
import { assetUrl, telHref, mailHref } from '../../lib/url'
import { initials } from '../../lib/format'
import type { TemplateProps } from '../types'

export const FONT_STACKS: Record<string, string> = {
  inter: "'Inter', system-ui, sans-serif",
  jakarta: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
  playfair: "'Playfair Display', Georgia, serif",
  cormorant: "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
  'space-grotesk': "'Space Grotesk', 'Inter', system-ui, sans-serif",
  mono: "'JetBrains Mono', ui-monospace, monospace",
}

const BUTTON_RADIUS: Record<string, string> = { rounded: '12px', pill: '999px', square: '3px', outline: '12px' }

export type QuickActionKey = 'call' | 'whatsapp' | 'email' | 'website' | 'map'

export interface QuickAction {
  key: QuickActionKey
  label: string
  href: string
  external?: boolean
}

function whatsappHref(mode: PublicMode): string | undefined {
  const link = mode.socialLinks.find((l) => l.platform === 'WhatsApp')?.url
  if (link && /^https?:\/\//i.test(link)) return link
  const digits = mode.contact.phone?.replace(/[^\d]/g, '')
  return digits ? `https://wa.me/${digits}` : undefined
}

/** YouTube / Vimeo links become privacy-friendly embeds; anything else is shown as a link. */
export function videoEmbedUrl(url: string | null | undefined): string | null {
  if (!url) return null
  try {
    const u = new URL(url)
    const host = u.hostname.replace(/^www\.|^m\./, '')
    if (host === 'youtu.be') return `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}`
    if (host === 'youtube.com') {
      const id = u.searchParams.get('v') ?? (u.pathname.startsWith('/shorts/') ? u.pathname.split('/')[2] : null)
      if (id) return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}`
    }
    if (host === 'vimeo.com' && /^\/\d+/.test(u.pathname)) return `https://player.vimeo.com/video${u.pathname}`
  } catch {
    /* not a URL */
  }
  return null
}

/**
 * Everything a template needs, derived once from shared profile data + the owner's appearance settings.
 * The same data powers every template — templates only decide presentation.
 */
export function deriveProfileView(props: Pick<TemplateProps, 'fullName' | 'photoUrl' | 'permanentUrl' | 'mode'>) {
  const { mode, fullName, photoUrl, permanentUrl } = props
  const data = deriveResumeData(mode, permanentUrl)
  const appearance: ModeAppearance = mode.appearance ?? {}
  const hidden = new Set<SectionVisibilityKey>(appearance.hiddenSections ?? [])
  const show = (key: SectionVisibilityKey) => !hidden.has(key)

  const style: Record<string, string> = {}
  if (appearance.primaryColor) style['--tp-primary'] = appearance.primaryColor
  if (appearance.secondaryColor) style['--tp-secondary'] = appearance.secondaryColor
  if (appearance.fontFamily && FONT_STACKS[appearance.fontFamily]) style['--tp-font'] = FONT_STACKS[appearance.fontFamily]!
  if (appearance.buttonStyle) style['--tp-radius'] = BUTTON_RADIUS[appearance.buttonStyle] ?? '12px'
  const background = assetUrl(appearance.backgroundImageUrl)
  if (background) style['--tp-bg-image'] = `url("${background}")`

  const quickActions: QuickAction[] = []
  if (show('contact')) {
    if (mode.contact.phone) quickActions.push({ key: 'call', label: 'Call', href: telHref(mode.contact.phone) })
    const wa = whatsappHref(mode)
    if (wa) quickActions.push({ key: 'whatsapp', label: 'WhatsApp', href: wa, external: true })
    if (mode.contact.email) quickActions.push({ key: 'email', label: 'Email', href: mailHref(mode.contact.email) })
    const web = data.contact.find((c) => c.kind === 'website')
    if (web?.href) quickActions.push({ key: 'website', label: 'Website', href: web.href, external: true })
    if (mode.contact.location)
      quickActions.push({
        key: 'map',
        label: 'Directions',
        href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mode.contact.location)}`,
        external: true,
      })
  }

  return {
    data,
    mode,
    fullName,
    firstName: fullName.split(/\s+/)[0] ?? fullName,
    initials: initials(fullName),
    photo: assetUrl(photoUrl) ?? null,
    cover: assetUrl(appearance.coverImageUrl) ?? null,
    background: background ?? null,
    video: show('video') ? (appearance.videoUrl ?? null) : null,
    videoEmbed: show('video') ? videoEmbedUrl(appearance.videoUrl) : null,
    outlineButtons: appearance.buttonStyle === 'outline',
    style: style as CSSProperties,
    show,
    quickActions,
    designation: mode.designation ?? mode.modeName,
    company: mode.companyName ?? mode.businessName ?? null,
    permanentUrl,
  }
}

export type ProfileView = ReturnType<typeof deriveProfileView>

export function useProfileView(props: TemplateProps): ProfileView {
  const { fullName, photoUrl, permanentUrl, mode } = props
  return useMemo(() => deriveProfileView({ fullName, photoUrl, permanentUrl, mode }), [fullName, photoUrl, permanentUrl, mode])
}
