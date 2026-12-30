import type { ModeType, ModeUpsertRequest, Profile, PublicMode, SocialLink, TemplateInfo, UpdateProfileRequest } from '@/types/api'
import { suitsAccount, templateTier } from '@/lib/entitlements'
import { modeTypes } from '@/lib/modeTypes'
import { EMAIL } from '@/lib/passwords'
import { normalizeSocialLinks } from '@/lib/socialLinks'
import { normalizeUrlInput, safeUrl } from '@/lib/url'
import { emptyModeForm, toPayload } from './modeForm'

/** What the card maker asks for. Behind it are two things: the person (shared by all cards) and one profile mode. */
export interface CardForm {
  fullName: string
  modeType: ModeType
  modeName: string
  designation: string
  companyName: string
  mobile: string
  email: string
  location: string
  website: string
  summary: string
  socialLinks: SocialLink[]
  templateId: number | null
}

const MAX_NAME = 60

/** Name for a card of this role that none of the others has yet, e.g. "Professional 2". */
export function freeName(modeType: ModeType, taken: string[]): string {
  const base = modeTypes[modeType].defaultName
  const used = new Set(taken.map((n) => n.trim().toLowerCase()))
  let name = base
  for (let n = 2; used.has(name.toLowerCase()); n++) name = `${base} ${n}`
  return name.slice(0, MAX_NAME)
}

export const startCard = (profile: Profile, modeType: ModeType, taken: string[] = []): CardForm => ({
  fullName: profile.fullName,
  modeType,
  modeName: freeName(modeType, taken),
  designation: '',
  companyName: '',
  mobile: profile.mobile ?? '',
  email: profile.email ?? '',
  location: profile.location ?? '',
  website: profile.website ?? '',
  summary: profile.summary ?? '',
  socialLinks: profile.socialLinks,
  templateId: null,
})

const blank = (v: string | null | undefined) => v?.trim() || null

/**
 * Decides what belongs to the person and what to this card only. The first card fills in the person; on later cards,
 * details that differ from what the person already has count for that card alone, so other cards don't change.
 */
export function splitCard(form: CardForm, profile: Profile, first: boolean): { profile: UpdateProfileRequest; profileChanged: boolean; mode: ModeUpsertRequest } {
  const typed = {
    mobile: blank(form.mobile),
    email: blank(form.email),
    location: blank(form.location),
    website: form.website.trim() ? normalizeUrlInput(form.website) : null,
    summary: blank(form.summary),
  }
  const person: UpdateProfileRequest = {
    fullName: form.fullName.trim(),
    mobile: profile.mobile,
    email: profile.email,
    location: profile.location,
    website: profile.website,
    summary: profile.summary,
    socialLinks: profile.socialLinks,
  }
  const own: Partial<typeof typed> = {}
  for (const key of ['mobile', 'email', 'location', 'website', 'summary'] as const) {
    if (first || !blank(profile[key])) person[key] = typed[key]
    else if (typed[key] !== profile[key]) own[key] = typed[key]
  }
  const links = normalizeSocialLinks(form.socialLinks)
  const known = new Map(profile.socialLinks.map((l) => [l.platform, l.url]))
  const added = links.filter((l) => known.get(l.platform) !== l.url)
  if (first || !profile.socialLinks.length) person.socialLinks = links

  return {
    profile: person,
    profileChanged: (Object.keys(person) as (keyof UpdateProfileRequest)[]).some((key) => JSON.stringify(person[key] ?? null) !== JSON.stringify(profile[key] ?? null)),
    mode: toPayload({
      ...emptyModeForm(form.modeType),
      modeName: form.modeName,
      designation: form.designation,
      companyName: form.companyName,
      contactPhone: own.mobile ?? '',
      contactEmail: own.email ?? '',
      location: own.location ?? '',
      website: own.website ?? '',
      summary: own.summary ?? '',
      socialLinks: person.socialLinks === links ? [] : added,
      templateId: form.templateId,
    }),
  }
}

/** Mistakes by field; links are named by their row, "socialLinks.0". */
export function validateCard(form: CardForm): Record<string, string> {
  const e: Record<string, string> = {}
  const name = form.modeName.trim()
  if (form.fullName.trim().length < 2) e.fullName = 'Enter your name.'
  if (name.length < 2 || name.length > MAX_NAME) e.modeName = 'Use 2–60 characters.'
  if (form.mobile.trim() && !/^[+\d][\d\s()-]{6,}$/.test(form.mobile.trim())) e.mobile = 'Enter a valid phone number.'
  if (form.email.trim() && !EMAIL.test(form.email.trim())) e.email = 'Enter a valid email address.'
  if (form.website.trim() && !safeUrl(normalizeUrlInput(form.website))) e.website = 'Enter a valid web address.'
  form.socialLinks.forEach((link, i) => {
    const [clean] = normalizeSocialLinks([link])
    if (clean && !safeUrl(clean.url)) e[`socialLinks.${i}`] = 'Enter a valid link.'
  })
  return e
}

/** Shows where things will go while a card is still empty. For the small preview only: nothing of this is ever saved. */
export function fillBlanks(mode: PublicMode): PublicMode {
  const { contact } = mode
  return {
    ...mode,
    designation: mode.designation ?? 'Your job title',
    companyName: mode.companyName ?? 'Your company',
    contact: { ...contact, phone: contact.phone ?? 'Your phone', email: contact.email ?? 'Your email', location: contact.location ?? 'Your city' },
  }
}

/** Designs for personal cards: the standard one, then the others that can be used right away, then those of a paid plan. `inUse` always stays in the list. */
export function cardDesigns(templates: TemplateInfo[], standard: string, inUse?: string | null): TemplateInfo[] {
  const rank = (t: TemplateInfo) => (t.isLocked ? 3 : t.key === standard ? 0 : templateTier(t) === 'Free' ? 1 : 2)
  return templates.filter((t) => suitsAccount(t, false) || t.key === inUse).sort((a, b) => rank(a) - rank(b))
}
