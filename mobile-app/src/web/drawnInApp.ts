import { cardThemes } from '@/profile/cardThemes'

// Kept apart from the designs themselves, so that asking costs nothing. A test compares it with the real lists.
export const FULL_PAGES = ['minimal-personal', 'professional-profile', 'basic-business', 'social-profile', 'simple-portfolio', 'contact-card', 'executive-elite', 'creator-studio', 'portfolio-pro', 'luxury-personal']
export const SHOPS = ['business-signature', 'restaurant-pro', 'corporate-enterprise']

const own = new Set([...FULL_PAGES, ...SHOPS, ...cardThemes.map((t) => t.key)])

/** Designs the app can't draw itself (also ones added to the website later) are shown as the website's page. */
export const isWebDesign = (key: string | null | undefined): key is string => !!key && !own.has(key)
