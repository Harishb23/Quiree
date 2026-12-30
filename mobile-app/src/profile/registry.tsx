import type { ComponentType } from 'react'
import { luminance, onBrandText } from '@/lib/color'
import { coverLook } from '@/web/designs'
import { isWebDesign } from '@/web/drawnInApp'
import { getCardTheme } from './cardThemes'
import BasicBusiness from './designs/BasicBusiness'
import ContactCard from './designs/ContactCard'
import CreatorStudio from './designs/CreatorStudio'
import ExecutiveElite from './designs/ExecutiveElite'
import LuxuryPersonal from './designs/LuxuryPersonal'
import MinimalPersonal from './designs/MinimalPersonal'
import PortfolioPro from './designs/PortfolioPro'
import ProfessionalProfile from './designs/ProfessionalProfile'
import SimplePortfolio from './designs/SimplePortfolio'
import SocialProfile from './designs/SocialProfile'
import { ProfileCard } from './ProfileCard'
import type { DesignProps } from './view'

/** Colours of the pinned "Save contact" bar and the status bar for a design. */
export interface BarTheme {
  bg: string
  accent: string
  onAccent: string
  buttonBg: string
  buttonText: string
  border: string
  /** Background behind the status bar and overscroll. */
  page: string
  dark: boolean
}

interface FullPage {
  component: ComponentType<DesignProps>
  bar: BarTheme
}

const light = (page: string, accent: string, border = 'rgba(0,0,0,0.1)', text = '#1c1b1f'): BarTheme => ({ bg: '#ffffff', accent, onAccent: onBrandText(accent), buttonBg: '#ffffff', buttonText: text, border, page, dark: false })

/** Designs that are the whole public page. Keys match the backend's template keys. */
const fullPages: Record<string, FullPage> = {
  'minimal-personal': { component: MinimalPersonal, bar: light('#fdfcfb', '#1c1b1f') },
  'professional-profile': { component: ProfessionalProfile, bar: light('#f3f5f9', '#2f6fed', '#dfe5ef', '#142033') },
  'basic-business': { component: BasicBusiness, bar: light('#f7faf9', '#0f766e', '#dceee9', '#12312f') },
  'social-profile': { component: SocialProfile, bar: light('#fff4ee', '#ff7a59', '#f3dfd5', '#221a2b') },
  'simple-portfolio': { component: SimplePortfolio, bar: light('#fafafa', '#111111', '#e6e6e6', '#111111') },
  'contact-card': { component: ContactCard, bar: light('#eef6fb', '#1f2a44', '#d5e6f1', '#18202f') },
  'executive-elite': {
    component: ExecutiveElite,
    bar: { bg: '#111113', accent: '#c9a24d', onAccent: '#0b0b0c', buttonBg: 'transparent', buttonText: '#e6cf94', border: 'rgba(201,162,77,0.35)', page: '#0b0b0c', dark: true },
  },
  'creator-studio': { component: CreatorStudio, bar: light('#fffaf2', '#15121f', '#15121f', '#15121f') },
  'portfolio-pro': { component: PortfolioPro, bar: light('#f4f1ea', '#0e0e0e', '#d9d3c6', '#0e0e0e') },
  'luxury-personal': { component: LuxuryPersonal, bar: light('#f7f2ea', '#2a1a22', '#e4d9c8', '#2b2320') },
}

export const DEFAULT_TEMPLATE_KEY = 'modern-glass'

export const isFullPageDesign = (key: string | null | undefined) => !!key && key in fullPages

export function barThemeFor(key: string | null | undefined, primary?: string | null): BarTheme {
  const full = key ? fullPages[key] : undefined
  if (full) return primary && !full.bar.dark ? { ...full.bar, accent: primary, onAccent: onBrandText(primary) } : full.bar
  if (isWebDesign(key)) {
    const look = coverLook(key)
    return { ...light(look.page, primary ?? look.accent), dark: luminance(look.page) < 0.4 }
  }
  const { palette: p, dark } = getCardTheme(key)
  return { bg: p.bar, accent: p.accent, onAccent: p.onAccent, buttonBg: p.btn2Bg, buttonText: p.btn2Fg, border: dark ? p.btn2Border : p.divider, page: p.bg, dark }
}

/** Renders a profile in its chosen design. */
export function ProfileDesign({
  templateKey,
  topInset,
  onBack,
  onChangeMode,
  onShare,
  onViewResume,
  ...props
}: DesignProps & {
  /** Overrides mode.templateKey (gallery previews). */
  templateKey?: string
  topInset?: number
  onBack?: () => void
  onChangeMode?: () => void
  onShare?: () => void
  onViewResume?: () => void
}) {
  const key = templateKey ?? props.mode.templateKey
  const full = fullPages[key]
  if (full) return <full.component {...props} />
  return (
    <ProfileCard
      fullName={props.fullName}
      photoUrl={props.photoUrl}
      permanentUrl={props.permanentUrl}
      mode={props.mode}
      templateKey={key}
      topInset={topInset}
      onBack={onBack}
      onChangeMode={onChangeMode}
      onShare={onShare}
      onViewResume={onViewResume}
    />
  )
}
