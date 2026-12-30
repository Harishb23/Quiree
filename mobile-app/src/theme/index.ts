import { Platform, type ViewStyle } from 'react-native'

/** Brand palette, taken from the website's design tokens. */
export const colors = {
  bg: '#ffffff',
  mist: '#f8f5ff',
  soft: '#f1ecfa',

  purple: '#6b3fa0',
  royal: '#58308b',
  deep: '#452269',
  hover: '#7c4db1',
  mutedPurple: '#8a76a3',
  lavender: '#ede3fa',
  lavenderStrong: '#e3d5f5',

  gold: '#d4a94f',
  goldDeep: '#c49a3a',
  goldSoft: '#f8efd8',
  goldDark: '#987126',

  text: '#30243d',
  textMuted: '#71677d',
  textFaint: '#9a91a5',
  textGold: '#8a6414',

  border: '#e9e1f2',
  borderStrong: '#d9cce9',

  success: '#1e8e5a',
  successBg: '#e6f6ee',
  successBorder: '#bfe6d1',
  warning: '#a86a12',
  warningBg: '#fdf3e1',
  warningBorder: '#f2dbb0',
  danger: '#d0383e',
  dangerBg: '#fdecec',
  dangerBorder: '#f5c7c9',

  white: '#ffffff',
  overlay: 'rgba(38, 20, 58, 0.55)',
} as const

export const gradients = {
  brand: ['#7c4db1', '#6b3fa0', '#452269'],
  premium: ['#e7c578', '#d4a94f', '#b88a2c'],
  mist: ['#ffffff', '#f8f5ff'],
  night: ['#6b3fa0', '#3b1c5c'],
} as const satisfies Record<string, readonly [string, string, ...string[]]>

export const radius = { sm: 10, md: 14, lg: 20, xl: 28, pill: 999 } as const

/** Page side padding. */
export const GUTTER = 18

export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  heavy: 'Inter_800ExtraBold',
  serif: 'PlayfairDisplay_700Bold',
  serifMedium: 'PlayfairDisplay_600SemiBold',
  cormorant: 'CormorantGaramond_600SemiBold',
  mono: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
} as const

/** Purple-tinted elevation shared by cards and floating elements. */
export const shadow = {
  sm: { boxShadow: '0 1px 2px rgba(69, 34, 105, 0.05), 0 4px 12px rgba(69, 34, 105, 0.05)' },
  md: { boxShadow: '0 2px 4px rgba(69, 34, 105, 0.05), 0 12px 28px rgba(69, 34, 105, 0.10)' },
  lg: { boxShadow: '0 4px 8px rgba(69, 34, 105, 0.08), 0 24px 48px rgba(69, 34, 105, 0.18)' },
} as const satisfies Record<string, ViewStyle>
