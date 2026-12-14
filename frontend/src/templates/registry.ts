import { lazy } from 'react'
import type { TemplateDefinition } from './types'
import ModernGlass from './modern-glass/ModernGlass'
import PremiumDark from './premium-dark/PremiumDark'
import Minimal from './minimal/Minimal'
import Corporate from './corporate/Corporate'
import GradientGlass from './gradient-glass/GradientGlass'
import CreativePortfolio from './creative-portfolio/CreativePortfolio'
import ElegantWhite from './elegant-white/ElegantWhite'
import SplitLayout from './split-layout/SplitLayout'
import NeonTech from './neon-tech/NeonTech'
import PersonalBranding from './personal-branding/PersonalBranding'

// Keys must match ProfileTemplates.Key seeded in the backend (SeedData.cs).
// Order and names follow the template design sheet (1 Classic Professional … 10 Elegant Personal).
// Full-page templates are code-split: a visitor only downloads the design they are looking at.
const MinimalPersonal = lazy(() => import('./minimal-personal/MinimalPersonal'))
const ProfessionalProfile = lazy(() => import('./professional-profile/ProfessionalProfile'))
const BasicBusiness = lazy(() => import('./basic-business/BasicBusiness'))
const SocialProfile = lazy(() => import('./social-profile/SocialProfile'))
const SimplePortfolio = lazy(() => import('./simple-portfolio/SimplePortfolio'))
const ContactCard = lazy(() => import('./contact-card/ContactCard'))
const ExecutiveElite = lazy(() => import('./executive-elite/ExecutiveElite'))
const CreatorStudio = lazy(() => import('./creator-studio/CreatorStudio'))
const PortfolioPro = lazy(() => import('./portfolio-pro/PortfolioPro'))
const LuxuryPersonal = lazy(() => import('./luxury-personal/LuxuryPersonal'))

export const templates: TemplateDefinition[] = [
  // Free collection
  { key: 'minimal-personal', name: 'Minimal Personal', component: MinimalPersonal, fullPage: true },
  { key: 'professional-profile', name: 'Professional Profile', component: ProfessionalProfile, fullPage: true },
  { key: 'basic-business', name: 'Basic Business Profile', component: BasicBusiness, fullPage: true },
  { key: 'social-profile', name: 'Social Media Profile', component: SocialProfile, fullPage: true },
  { key: 'simple-portfolio', name: 'Simple Portfolio', component: SimplePortfolio, fullPage: true },
  { key: 'contact-card', name: 'Personal Contact Card', component: ContactCard, fullPage: true },
  // Premium (Pro)
  { key: 'executive-elite', name: 'Executive Elite', component: ExecutiveElite, fullPage: true },
  { key: 'creator-studio', name: 'Creator Studio', component: CreatorStudio, fullPage: true },
  { key: 'portfolio-pro', name: 'Creative Portfolio Pro', component: PortfolioPro, fullPage: true },
  { key: 'luxury-personal', name: 'Luxury Personal', component: LuxuryPersonal, fullPage: true },
  // Original collection (card + résumé)
  { key: 'personal-branding', name: 'Classic Professional', component: PersonalBranding },
  { key: 'modern-glass', name: 'Modern Glass', component: ModernGlass },
  { key: 'minimal', name: 'Minimal White', component: Minimal },
  { key: 'premium-dark', name: 'Premium Dark', component: PremiumDark },
  { key: 'gradient-glass', name: 'Gradient Pro', component: GradientGlass },
  { key: 'creative-portfolio', name: 'Creative Portfolio', component: CreativePortfolio },
  { key: 'corporate', name: 'Corporate Executive', component: Corporate },
  { key: 'split-layout', name: 'Modern Split', component: SplitLayout },
  { key: 'neon-tech', name: 'Neon Tech', component: NeonTech },
  { key: 'elegant-white', name: 'Elegant Personal', component: ElegantWhite },
]

export const DEFAULT_TEMPLATE_KEY = 'modern-glass'

export const isFullPageTemplate = (key: string | null | undefined) => !!templates.find((t) => t.key === key)?.fullPage

export function getTemplate(key: string | null | undefined): TemplateDefinition {
  return templates.find((t) => t.key === key) ?? templates.find((t) => t.key === DEFAULT_TEMPLATE_KEY)!
}
