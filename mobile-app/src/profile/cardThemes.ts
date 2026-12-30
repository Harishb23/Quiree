/**
 * The 10 mobile card designs viewers see after scanning a QR code. Keys match ProfileTemplates.Key in the
 * backend, so each mode's chosen template drives its card.
 */
export type HeroLayout = 'classic' | 'left' | 'cover' | 'split' | 'right'

export interface CardPalette {
  bg: string
  /** Layered gradients painted over `bg`. */
  bgImage?: string
  text: string
  muted: string
  accent: string
  onAccent: string
  panel: string
  panelBorder: string
  chipBg: string
  chipText: string
  chipBorder?: string
  iconBg: string
  iconFg: string
  sectionIcon: string
  quickBg: string
  quickFg: string
  quickBorder: string
  btn2Bg: string
  btn2Fg: string
  btn2Border: string
  divider: string
  /** Ring around the photo. */
  ring: string
  ringImage?: string
  link: string
  /** Background of the pinned action bar. */
  bar: string
  coverImage?: string
}

export interface CardTheme {
  key: string
  name: string
  hero: HeroLayout
  skills: 'chips' | 'tiles'
  /** Services shown as icon tiles instead of a list. */
  serviceTiles: boolean
  /** Shows the stats strip (experience / projects / skills). */
  stats: boolean
  /** Dark designs need light status-bar text. */
  dark: boolean
  palette: CardPalette
}

const BASE: CardPalette = {
  bg: '#ffffff',
  text: '#14182b',
  muted: '#5d6478',
  accent: '#5b4bff',
  onAccent: '#ffffff',
  panel: 'transparent',
  panelBorder: 'transparent',
  chipBg: '#eef0f7',
  chipText: '#2a3150',
  iconBg: '#eef0f7',
  iconFg: '#5b4bff',
  sectionIcon: '#5b4bff',
  quickBg: '#ffffff',
  quickFg: '#5b4bff',
  quickBorder: 'rgba(0,0,0,0.08)',
  btn2Bg: '#ffffff',
  btn2Fg: '#14182b',
  btn2Border: 'rgba(0,0,0,0.12)',
  divider: 'rgba(0,0,0,0.07)',
  ring: '#ffffff',
  link: '#5b4bff',
  bar: '#ffffff',
}

/** Fills the palette in the way the website's CSS does: icons, links and quick actions follow the accent. */
function palette(p: Partial<CardPalette> & { accent: string; text: string; bg: string }): CardPalette {
  return { ...BASE, iconFg: p.accent, sectionIcon: p.accent, quickFg: p.accent, link: p.accent, btn2Fg: p.text, bar: p.bg, ...p }
}

export const cardThemes: CardTheme[] = [
  {
    key: 'personal-branding',
    name: 'Classic Professional',
    hero: 'classic',
    skills: 'chips',
    serviceTiles: false,
    stats: false,
    dark: false,
    palette: palette({
      bg: '#ffffff',
      bgImage: 'linear-gradient(180deg, #e9f1fc 0%, #f6f9fe 40%, #ffffff 100%)',
      text: '#10223f',
      muted: '#4b5a74',
      accent: '#1f5bd7',
      panel: '#ffffff',
      panelBorder: '#e3eaf5',
      chipBg: '#eef3fb',
      chipText: '#1d2f55',
      iconBg: '#f2f6fd',
      divider: '#e3eaf5',
    }),
  },
  {
    key: 'modern-glass',
    name: 'Modern Glass',
    hero: 'left',
    skills: 'tiles',
    serviceTiles: false,
    stats: false,
    dark: true,
    palette: palette({
      bg: '#2f3fc4',
      bgImage:
        'radial-gradient(420px 260px at 90% 0%, rgba(150, 120, 255, 0.55), rgba(150, 120, 255, 0) 70%), radial-gradient(380px 300px at 0% 60%, rgba(70, 110, 255, 0.45), rgba(70, 110, 255, 0) 70%), linear-gradient(165deg, #2b1f8f 0%, #2f3fc4 55%, #4a2cb8 100%)',
      text: '#ffffff',
      muted: 'rgba(235,236,255,0.8)',
      accent: '#6d5cff',
      panel: 'rgba(255,255,255,0.1)',
      panelBorder: 'rgba(255,255,255,0.18)',
      chipBg: 'rgba(255,255,255,0.16)',
      chipText: '#ffffff',
      iconBg: 'rgba(255,255,255,0.1)',
      iconFg: '#a9c2ff',
      sectionIcon: '#ffffff',
      quickBg: '#5a7cff',
      quickFg: '#ffffff',
      quickBorder: 'rgba(255,255,255,0.25)',
      btn2Bg: 'rgba(255,255,255,0.12)',
      btn2Fg: '#ffffff',
      btn2Border: 'rgba(255,255,255,0.3)',
      divider: 'rgba(255,255,255,0.14)',
      ring: '#8fa6ff',
      ringImage: 'linear-gradient(135deg, #ffffff, #8fa6ff)',
      link: '#cfd8ff',
      bar: '#2f2494',
    }),
  },
  {
    key: 'minimal',
    name: 'Minimal White',
    hero: 'left',
    skills: 'chips',
    serviceTiles: false,
    stats: false,
    dark: false,
    palette: palette({
      bg: '#ffffff',
      text: '#111111',
      muted: '#555555',
      accent: '#111111',
      chipBg: '#f1f1f1',
      chipText: '#222222',
      iconBg: '#f6f6f6',
      quickBorder: '#d9d9d9',
      divider: '#ececec',
    }),
  },
  {
    key: 'premium-dark',
    name: 'Premium Dark',
    hero: 'left',
    skills: 'tiles',
    serviceTiles: false,
    stats: false,
    dark: true,
    palette: palette({
      bg: '#0c0c0f',
      bgImage: 'radial-gradient(360px 260px at 100% 0%, rgba(229, 184, 75, 0.22), rgba(229, 184, 75, 0) 70%)',
      text: '#f6f1e7',
      muted: 'rgba(246,241,231,0.7)',
      accent: '#e5b84b',
      onAccent: '#1a1406',
      panel: 'rgba(255,255,255,0.04)',
      panelBorder: 'rgba(229,184,75,0.22)',
      chipBg: 'rgba(229,184,75,0.14)',
      chipText: '#f3d68f',
      iconBg: 'rgba(255,255,255,0.04)',
      quickBg: '#17161a',
      quickBorder: 'rgba(229,184,75,0.45)',
      btn2Bg: 'transparent',
      btn2Border: 'rgba(229,184,75,0.45)',
      divider: 'rgba(229,184,75,0.18)',
      ring: '#e5b84b',
      ringImage: 'linear-gradient(135deg, #f7dc8c, #b8862b)',
    }),
  },
  {
    key: 'gradient-glass',
    name: 'Gradient Pro',
    hero: 'left',
    skills: 'chips',
    serviceTiles: true,
    stats: false,
    dark: true,
    palette: palette({
      bg: '#a21caf',
      bgImage:
        'radial-gradient(360px 300px at 0% 0%, rgba(255, 255, 255, 0.18), rgba(255, 255, 255, 0) 70%), linear-gradient(155deg, #6d28d9 0%, #a21caf 50%, #e1468e 100%)',
      text: '#ffffff',
      muted: 'rgba(255,240,252,0.88)',
      accent: '#ffffff',
      onAccent: '#9d1a9e',
      panel: 'rgba(255,255,255,0.14)',
      panelBorder: 'rgba(255,255,255,0.24)',
      chipBg: 'rgba(255,255,255,0.2)',
      chipText: '#ffffff',
      iconBg: 'rgba(255,255,255,0.16)',
      quickBg: 'rgba(255,255,255,0.2)',
      quickBorder: 'rgba(255,255,255,0.35)',
      btn2Bg: 'rgba(255,255,255,0.14)',
      btn2Border: 'rgba(255,255,255,0.4)',
      divider: 'rgba(255,255,255,0.2)',
      bar: '#8c1e8c',
    }),
  },
  {
    key: 'creative-portfolio',
    name: 'Creative Portfolio',
    hero: 'cover',
    skills: 'chips',
    serviceTiles: false,
    stats: false,
    dark: false,
    palette: palette({
      bg: '#fbfaff',
      text: '#1c1530',
      muted: '#5f5874',
      accent: '#7c3aed',
      chipBg: '#f3effe',
      chipText: '#4c1d95',
      iconBg: '#f6f3ff',
      divider: '#ece7fb',
      coverImage:
        'linear-gradient(180deg, rgba(251, 250, 255, 0) 40%, rgba(251, 250, 255, 1) 100%), radial-gradient(160px 90px at 80% 30%, #f9a8d4, rgba(249, 168, 212, 0) 70%), radial-gradient(200px 120px at 20% 20%, #a78bfa, rgba(167, 139, 250, 0) 70%), linear-gradient(135deg, #312e81, #7c3aed)',
    }),
  },
  {
    key: 'corporate',
    name: 'Corporate Executive',
    hero: 'cover',
    skills: 'chips',
    serviceTiles: false,
    stats: false,
    dark: false,
    palette: palette({
      bg: '#ffffff',
      text: '#0f1d3a',
      muted: '#4a5672',
      accent: '#1e3a8a',
      chipBg: '#edf1f9',
      chipText: '#1e3a8a',
      iconBg: '#f3f6fb',
      divider: '#e6ebf3',
      coverImage: 'linear-gradient(180deg, rgba(255, 255, 255, 0) 35%, #ffffff 100%), linear-gradient(160deg, #1e40af 0%, #3b82f6 55%, #93c5fd 100%)',
    }),
  },
  {
    key: 'split-layout',
    name: 'Modern Split',
    hero: 'split',
    skills: 'chips',
    serviceTiles: false,
    stats: false,
    dark: false,
    palette: palette({
      bg: '#ffffff',
      text: '#0f1f3d',
      muted: '#4d5a73',
      accent: '#15803d',
      chipBg: '#eef2f7',
      chipText: '#0f1f3d',
      iconBg: '#f4f6fa',
      divider: '#e7ebf1',
      quickBg: 'rgba(255,255,255,0.92)',
      quickFg: '#0f1f3d',
      sectionIcon: '#0f1f3d',
    }),
  },
  {
    key: 'neon-tech',
    name: 'Neon Tech',
    hero: 'left',
    skills: 'chips',
    serviceTiles: false,
    stats: true,
    dark: true,
    palette: palette({
      bg: '#060d22',
      bgImage: 'radial-gradient(300px 200px at 50% 0%, rgba(34, 211, 238, 0.18), rgba(34, 211, 238, 0) 70%)',
      text: '#e6f7ff',
      muted: 'rgba(205,233,255,0.74)',
      accent: '#22d3ee',
      onAccent: '#04202a',
      panel: 'rgba(34,211,238,0.04)',
      panelBorder: 'rgba(34,211,238,0.28)',
      chipBg: 'transparent',
      chipText: '#e6f7ff',
      chipBorder: 'rgba(34,211,238,0.55)',
      iconBg: 'rgba(34,211,238,0.06)',
      quickBg: '#0b1730',
      quickBorder: 'rgba(34,211,238,0.5)',
      btn2Bg: 'transparent',
      btn2Border: 'rgba(34,211,238,0.5)',
      divider: 'rgba(34,211,238,0.2)',
      ring: '#22d3ee',
      ringImage: 'linear-gradient(135deg, #22d3ee, #a855f7)',
    }),
  },
  {
    key: 'elegant-white',
    name: 'Elegant Personal',
    hero: 'right',
    skills: 'chips',
    serviceTiles: true,
    stats: false,
    dark: false,
    palette: palette({
      bg: '#fbf6ee',
      bgImage: 'radial-gradient(260px 200px at 0% 0%, rgba(214, 180, 120, 0.25), rgba(214, 180, 120, 0) 70%)',
      text: '#3a2717',
      muted: '#6e5a46',
      accent: '#7a4a26',
      chipBg: '#f3e8d8',
      chipText: '#5b3818',
      iconBg: '#ffffff',
      iconFg: '#c2581f',
      panelBorder: '#efe2cf',
      quickFg: '#3a2717',
      divider: '#efe2cf',
      ring: '#e8cfa3',
      ringImage: 'linear-gradient(135deg, #e8cfa3, #ffffff)',
    }),
  },
]

export function getCardTheme(key: string | null | undefined): CardTheme {
  return cardThemes.find((t) => t.key === key) ?? cardThemes.find((t) => t.key === 'modern-glass')!
}
