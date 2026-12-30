import { useMemo } from 'react'
import { deriveResumeData } from '@/lib/resume'
import { initials } from '@/lib/format'
import { assetUrl, mailHref, telHref } from '@/lib/url'
import type { FontKey, ModeAppearance, PublicMode, SectionVisibilityKey } from '@/types/api'
import { useDesignFonts, type Weight } from './fonts'

export interface DesignProps {
  fullName: string
  photoUrl: string | null
  /** Permanent public profile URL (the same one the QR code holds). */
  permanentUrl: string
  mode: PublicMode
  /** Miniature or preview: no entrance animation. */
  still?: boolean
}

const BUTTON_RADIUS: Record<string, number> = { rounded: 12, pill: 999, square: 3, outline: 12 }

export type QuickActionKey = 'call' | 'whatsapp' | 'email' | 'website' | 'map'

export interface QuickAction {
  key: QuickActionKey
  label: string
  href: string
}

export const mapsHref = (place: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`

export function whatsappHref(mode: PublicMode): string | undefined {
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

/** Whole years since the earliest job started. */
export function yearsOfExperience(mode: PublicMode): number {
  const starts = mode.workExperiences.map((w) => w.startDate).filter((d): d is string => !!d)
  if (!starts.length) return 0
  const earliest = Math.min(...starts.map((d) => new Date(d).getTime()))
  return Math.max(0, Math.floor((Date.now() - earliest) / 31_557_600_000))
}

/**
 * Everything a design needs, derived once from the profile and the owner's appearance settings.
 * The same data powers every design; designs only decide how it looks.
 */
export function deriveProfileView({ fullName, photoUrl, permanentUrl, mode }: DesignProps) {
  const data = deriveResumeData(mode, permanentUrl)
  const appearance: ModeAppearance = mode.appearance ?? {}
  const hidden = new Set<SectionVisibilityKey>(appearance.hiddenSections ?? [])
  const show = (key: SectionVisibilityKey) => !hidden.has(key)

  const quickActions: QuickAction[] = []
  if (show('contact')) {
    if (mode.contact.phone) quickActions.push({ key: 'call', label: 'Call', href: telHref(mode.contact.phone) })
    const wa = whatsappHref(mode)
    if (wa) quickActions.push({ key: 'whatsapp', label: 'WhatsApp', href: wa })
    if (mode.contact.email) quickActions.push({ key: 'email', label: 'Email', href: mailHref(mode.contact.email) })
    const web = data.contact.find((c) => c.kind === 'website')
    if (web?.href) quickActions.push({ key: 'website', label: 'Website', href: web.href })
    if (mode.contact.location) quickActions.push({ key: 'map', label: 'Directions', href: mapsHref(mode.contact.location) })
  }

  return {
    data,
    mode,
    fullName,
    firstName: fullName.split(/\s+/)[0] ?? fullName,
    initials: initials(fullName),
    photo: assetUrl(photoUrl) ?? null,
    cover: assetUrl(appearance.coverImageUrl) ?? null,
    background: assetUrl(appearance.backgroundImageUrl) ?? null,
    video: show('video') ? (appearance.videoUrl ?? null) : null,
    videoEmbed: show('video') ? videoEmbedUrl(appearance.videoUrl) : null,
    primary: appearance.primaryColor || undefined,
    secondary: appearance.secondaryColor || undefined,
    fontFamily: appearance.fontFamily ?? undefined,
    /** Corner radius for buttons, when the owner chose a button style. */
    radius: appearance.buttonStyle ? (BUTTON_RADIUS[appearance.buttonStyle] ?? 12) : undefined,
    show,
    quickActions,
    designation: mode.designation ?? mode.modeName,
    company: mode.companyName ?? mode.businessName ?? null,
    permanentUrl,
  }
}

export type ProfileView = ReturnType<typeof deriveProfileView> & {
  still: boolean
  /** Body font at a weight. */
  font: (weight?: Weight) => string
  /** Heading font at a weight. */
  head: (weight?: Weight) => string
  /** A specific family, whatever the owner chose. */
  face: (family: FontKey, weight?: Weight) => string
}

/** `body` and `heading` are the design's own fonts; the owner's font choice replaces both. */
export function useProfileView(props: DesignProps, body: FontKey = 'inter', heading: FontKey = body, extra: FontKey[] = []): ProfileView {
  const { fullName, photoUrl, permanentUrl, mode, still = false } = props
  const base = useMemo(() => deriveProfileView({ fullName, photoUrl, permanentUrl, mode }), [fullName, photoUrl, permanentUrl, mode])
  const bodyFont = base.fontFamily ?? body
  const headFont = base.fontFamily ?? heading
  const face = useDesignFonts([bodyFont, headFont, ...extra])
  return { ...base, still, face, font: (w) => face(bodyFont, w), head: (w) => face(headFont, w) }
}
