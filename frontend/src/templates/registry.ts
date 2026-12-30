import { lazy, type ComponentType } from 'react'
import type { TemplateDefinition, TemplateProps } from './types'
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
const loaders = new Map<string, () => Promise<unknown>>()
function design(key: string, load: () => Promise<{ default: ComponentType<TemplateProps> }>) {
  loaders.set(key, load)
  return lazy(load)
}

/** Fetches a design ahead of time. Without a connection it is simply fetched when it is shown. */
export function preloadTemplate(key: string | null | undefined): void {
  loaders.get(key ?? '')?.().catch(() => {})
}

const MinimalPersonal = design('minimal-personal', () => import('./minimal-personal/MinimalPersonal'))
const ProfessionalProfile = design('professional-profile', () => import('./professional-profile/ProfessionalProfile'))
const BasicBusiness = design('basic-business', () => import('./basic-business/BasicBusiness'))
const SocialProfile = design('social-profile', () => import('./social-profile/SocialProfile'))
const SimplePortfolio = design('simple-portfolio', () => import('./simple-portfolio/SimplePortfolio'))
const ContactCard = design('contact-card', () => import('./contact-card/ContactCard'))
const ExecutiveElite = design('executive-elite', () => import('./executive-elite/ExecutiveElite'))
const CreatorStudio = design('creator-studio', () => import('./creator-studio/CreatorStudio'))
const PortfolioPro = design('portfolio-pro', () => import('./portfolio-pro/PortfolioPro'))
const LuxuryPersonal = design('luxury-personal', () => import('./luxury-personal/LuxuryPersonal'))
const SignatureCard = design('signature-card', () => import('./signature-card/SignatureCard'))
const StoryProfile = design('story-profile', () => import('./story-profile/StoryProfile'))
const BoardingPass = design('boarding-pass', () => import('./boarding-pass/BoardingPass'))
const CoverStory = design('cover-story', () => import('./cover-story/CoverStory'))
const Vinyl = design('vinyl', () => import('./vinyl/Vinyl'))
const NightSky = design('night-sky', () => import('./night-sky/NightSky'))
const TravelJournal = design('travel-journal', () => import('./travel-journal/TravelJournal'))
const BentoBoard = design('bento-board', () => import('./bento-board/BentoBoard'))
const Blueprint = design('blueprint', () => import('./blueprint/Blueprint'))
const CareerMetro = design('career-metro', () => import('./career-metro/CareerMetro'))
const HelloChat = design('hello-chat', () => import('./hello-chat/HelloChat'))
const MoviePremiere = design('movie-premiere', () => import('./movie-premiere/MoviePremiere'))
const GrandTimepiece = design('grand-timepiece', () => import('./grand-timepiece/GrandTimepiece'))
const RoyalCard = design('royal-card', () => import('./royal-card/RoyalCard'))
const SealedLetter = design('sealed-letter', () => import('./sealed-letter/SealedLetter'))
const NeonNights = design('neon-nights', () => import('./neon-nights/NeonNights'))
const TheSummit = design('the-summit', () => import('./the-summit/TheSummit'))
const PlayerOne = design('player-one', () => import('./player-one/PlayerOne'))
const ThroughTheLens = design('through-the-lens', () => import('./through-the-lens/ThroughTheLens'))
const ComicHero = design('comic-hero', () => import('./comic-hero/ComicHero'))
const ArtGallery = design('art-gallery', () => import('./art-gallery/ArtGallery'))

export const templates: TemplateDefinition[] = [
  // Free collection
  { key: 'minimal-personal', name: 'Minimal Personal', component: MinimalPersonal, fullPage: true,
    omits: ['duties', 'projects', 'achievements', 'education', 'certifications', 'contact'] },
  { key: 'professional-profile', name: 'Professional Profile', component: ProfessionalProfile, fullPage: true,
    omits: ['responsibilities', 'projects', 'services', 'achievements', 'custom', 'contact'] },
  { key: 'basic-business', name: 'Basic Business Profile', component: BasicBusiness, fullPage: true,
    omits: ['projects', 'experience', 'achievements', 'education', 'certifications', 'skills', 'custom', 'contact'] },
  { key: 'social-profile', name: 'Social Media Profile', component: SocialProfile, fullPage: true,
    omits: ['services', 'projects', 'experience', 'achievements', 'education', 'certifications', 'skills', 'custom', 'contact'] },
  { key: 'simple-portfolio', name: 'Simple Portfolio', component: SimplePortfolio, fullPage: true,
    omits: ['duties', 'services', 'achievements', 'education', 'certifications', 'custom', 'contact'] },
  { key: 'contact-card', name: 'Personal Contact Card', component: ContactCard, fullPage: true,
    omits: ['services', 'projects', 'experience', 'achievements', 'education', 'certifications', 'skills', 'custom'] },
  // Premium (Pro)
  { key: 'executive-elite', name: 'Executive Elite', component: ExecutiveElite, fullPage: true, dark: true,
    omits: ['education', 'certifications', 'skills', 'custom', 'contact'] },
  { key: 'creator-studio', name: 'Creator Studio', component: CreatorStudio, fullPage: true,
    omits: ['experience', 'education', 'certifications', 'skills', 'custom', 'contact'] },
  { key: 'portfolio-pro', name: 'Creative Portfolio Pro', component: PortfolioPro, fullPage: true,
    omits: ['duties', 'services', 'education', 'certifications', 'contact'] },
  { key: 'luxury-personal', name: 'Luxury Personal', component: LuxuryPersonal, fullPage: true,
    omits: ['duties', 'projects', 'education', 'certifications', 'skills', 'custom', 'contact'] },
  { key: 'signature-card', name: 'Signature Card', component: SignatureCard, fullPage: true, dark: true },
  { key: 'story-profile', name: 'Story Profile', component: StoryProfile, fullPage: true, dark: true,
    omits: ['responsibilities', 'contact'] },
  { key: 'boarding-pass', name: 'Boarding Pass', component: BoardingPass, fullPage: true },
  { key: 'cover-story', name: 'Cover Story', component: CoverStory, fullPage: true },
  { key: 'vinyl', name: 'Vinyl', component: Vinyl, fullPage: true, dark: true },
  { key: 'night-sky', name: 'Night Sky', component: NightSky, fullPage: true, dark: true },
  { key: 'travel-journal', name: 'Travel Journal', component: TravelJournal, fullPage: true },
  { key: 'bento-board', name: 'Bento Board', component: BentoBoard, fullPage: true },
  { key: 'blueprint', name: 'Blueprint', component: Blueprint, fullPage: true, dark: true },
  { key: 'career-metro', name: 'Career Metro', component: CareerMetro, fullPage: true },
  { key: 'hello-chat', name: 'Hello Chat', component: HelloChat, fullPage: true },
  { key: 'movie-premiere', name: 'Movie Premiere', component: MoviePremiere, fullPage: true, dark: true },
  { key: 'grand-timepiece', name: 'Grand Timepiece', component: GrandTimepiece, fullPage: true, dark: true },
  { key: 'royal-card', name: 'Royal Card', component: RoyalCard, fullPage: true, dark: true },
  { key: 'sealed-letter', name: 'Sealed Letter', component: SealedLetter, fullPage: true },
  { key: 'neon-nights', name: 'Neon Nights', component: NeonNights, fullPage: true, dark: true },
  { key: 'the-summit', name: 'The Summit', component: TheSummit, fullPage: true, dark: true },
  { key: 'player-one', name: 'Player One', component: PlayerOne, fullPage: true },
  { key: 'through-the-lens', name: 'Through the Lens', component: ThroughTheLens, fullPage: true, dark: true },
  { key: 'comic-hero', name: 'Comic Hero', component: ComicHero, fullPage: true },
  { key: 'art-gallery', name: 'Art Gallery', component: ArtGallery, fullPage: true },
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
